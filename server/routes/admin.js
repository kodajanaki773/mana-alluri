import { Router } from "express";
import multer from "multer";
import csvParser from "csv-parser";
import { Readable } from "node:stream";
import { AdminUser, AuditHistory, Grievance, Source, Village, resourceModels } from "../models/index.js";
import { asyncHandler, HttpError } from "../lib/http.js";
import { requireAuth, requireRoles } from "../middleware/auth.js";
import { resolveSafeHttpsUrl } from "../lib/urlSafety.js";
import { checkOfficialLink } from "../jobs/maintenance.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter(_req, file, callback) {
    if (!file.originalname.toLowerCase().endsWith(".csv")) return callback(new HttpError(400, "Choose a .csv file."));
    callback(null, true);
  },
});
const allowedResources = { ...resourceModels, sources: Source };
const editableRoles = [requireAuth, requireRoles("admin", "editor")];
const reviewRoles = [requireAuth, requireRoles("admin", "reviewer")];
const grievanceStatuses = ["Submitted", "Under Review", "Assigned", "In Progress", "Resolved", "Rejected"];
const villageResources = new Set(["villages", "village-services", "village-projects", "village-reports"]);
const resetVerificationOnEdit = new Set([...villageResources, "news-events"]);

function adminGrievance(record) {
  const value = record.toObject ? record.toObject() : record;
  return {
    id: value._id?.toString() ?? value.id,
    reference: value.reference,
    category: value.category,
    title: value.title || value.description?.slice(0, 120) || "",
    mandal: value.mandal,
    village: value.village,
    description: value.description,
    reporterName: value.reporterName ?? "",
    contact: value.contact ?? "",
    department: value.department ?? "",
    assignedOfficer: value.assignedOfficer ?? "",
    attachments: (value.attachments ?? []).map(({ _id, fileName, contentType, size }) => ({
      id: _id?.toString(),
      fileName,
      contentType,
      size,
    })),
    status: value.status,
    createdAt: value.createdAt,
    statusHistory: (value.statusHistory ?? []).map((item) => ({
      status: item.status,
      message: item.message,
      updatedByEmail: item.updatedByEmail ?? "",
      createdAt: item.createdAt,
    })),
  };
}

function getModel(resource) {
  const Model = allowedResources[resource];
  if (!Model) throw new HttpError(404, "Unknown resource.");
  return Model;
}

async function validateVillageReference(resource, input) {
  if (!["village-services", "village-projects", "village-reports"].includes(resource) || input.villageId === undefined) return;
  const villageId = typeof input.villageId === "string" ? input.villageId.trim() : "";
  if (!/^[a-f\d]{24}$/i.test(villageId) || !await Village.exists({ _id: villageId })) {
    throw new HttpError(400, "Choose an existing village record.");
  }
}

function cleanInput(body, { creating = false } = {}) {
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new HttpError(400, "A record object is required.");
  const value = { ...body };
  for (const key of ["_id", "id", "__v", "createdAt", "updatedAt", "status", "linkCheckStatus", "linkCheckedAt", "linkCheckMessage"]) {
    delete value[key];
  }
  if (value.coordinates && typeof value.coordinates === "object") {
    value.coordinates = {
      latitude: value.coordinates.latitude,
      longitude: value.coordinates.longitude,
    };
  }
  if (creating) value.status = "Unverified";
  return value;
}

async function writeAudit(req, action, resourceType, resourceId, before, after, reason) {
  await AuditHistory.create({
    actor: req.user.id,
    actorEmail: req.user.email,
    action,
    resourceType,
    resourceId: String(resourceId),
    before,
    after,
    reason: typeof reason === "string" ? reason.slice(0, 500) : undefined,
  });
}

function safeSnapshot(record) {
  if (!record) return undefined;
  const snapshot = record.toObject ? record.toObject() : { ...record };
  delete snapshot.__v;
  return snapshot;
}

router.use(requireAuth);

router.get("/dashboard", requireRoles("admin", "editor", "reviewer"), asyncHandler(async (_req, res) => {
  const totals = {};
  for (const [resource, Model] of Object.entries(resourceModels)) {
    const [all, verified, unverified, expired] = await Promise.all([
      Model.countDocuments(),
      Model.countDocuments({ status: "Verified" }),
      Model.countDocuments({ status: "Unverified" }),
      Model.countDocuments({ status: "Expired" }),
    ]);
    totals[resource] = { all, verified, unverified, expired };
  }
  res.json({ totals, countedAt: new Date().toISOString() });
}));

router.get("/grievances", requireRoles("admin", "reviewer"), asyncHandler(async (req, res) => {
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit ?? "50", 10) || 50));
  const page = Math.max(1, Number.parseInt(req.query.page ?? "1", 10) || 1);
  const filter = {};
  if (grievanceStatuses.includes(req.query.status)) filter.status = req.query.status;
  const search = typeof req.query.search === "string" ? req.query.search.trim().slice(0, 100) : "";
  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = ["reference", "category", "mandal", "village", "description"].map((field) => ({
      [field]: { $regex: escaped, $options: "i" },
    }));
  }
  const [records, total] = await Promise.all([
    Grievance.find(filter).select("+contact +reporterName").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Grievance.countDocuments(filter),
  ]);
  res.json({
    data: records.map(adminGrievance),
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
}));

router.patch("/grievances/:id", ...reviewRoles, asyncHandler(async (req, res) => {
  if (!grievanceStatuses.includes(req.body?.status)) throw new HttpError(400, "Choose a valid complaint status.");
  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  if (message.length > 500) throw new HttpError(400, "Status update message must be 500 characters or fewer.");
  if (req.body?.department !== undefined && typeof req.body.department !== "string") {
    throw new HttpError(400, "Department must be text.");
  }
  if (req.body?.assignedOfficer !== undefined && typeof req.body.assignedOfficer !== "string") {
    throw new HttpError(400, "Assigned officer must be text.");
  }
  const department = req.body?.department === undefined ? undefined : req.body.department.trim();
  const assignedOfficer = req.body?.assignedOfficer === undefined ? undefined : req.body.assignedOfficer.trim();
  if ((department !== undefined && department.length > 120) || (assignedOfficer !== undefined && assignedOfficer.length > 120)) {
    throw new HttpError(400, "Department and assigned officer must be 120 characters or fewer.");
  }
  const record = await Grievance.findById(req.params.id).select("+contact +reporterName");
  if (!record) throw new HttpError(404, "Complaint not found.");
  const assignmentChanged =
    (department !== undefined && department !== (record.department ?? ""))
    || (assignedOfficer !== undefined && assignedOfficer !== (record.assignedOfficer ?? ""));
  const statusChanged = record.status !== req.body.status;
  if (record.status === req.body.status && !message && !assignmentChanged) {
    throw new HttpError(400, "Change the status or provide a status update message.");
  }

  const statusMessages = {
    "Under Review": "An authorized administrator is reviewing your complaint.",
    Assigned: "The complaint was assigned for follow-up.",
    "In Progress": "Work on your complaint is in progress.",
    Resolved: "An authorized administrator marked your complaint as resolved.",
    Rejected: "An authorized administrator marked your complaint as rejected.",
    Submitted: "Your complaint was returned to the submitted state.",
  };
  record.status = req.body.status;
  if (department !== undefined) record.department = department;
  if (assignedOfficer !== undefined) record.assignedOfficer = assignedOfficer;
  record.statusHistory.push({
    status: record.status,
    message: message || (statusChanged ? statusMessages[record.status] : "Assignment details were updated."),
    updatedBy: req.user.id,
    updatedByEmail: req.user.email,
    createdAt: new Date(),
  });
  await record.save();
  res.json(adminGrievance(record));
}));

router.get("/grievances/:id/attachments/:attachmentId", ...reviewRoles, asyncHandler(async (req, res) => {
  const record = await Grievance.findById(req.params.id).select("+attachments.data");
  if (!record) throw new HttpError(404, "Complaint not found.");
  const attachment = record.attachments.id(req.params.attachmentId);
  if (!attachment) throw new HttpError(404, "Attachment not found.");
  res.set({
    "Content-Type": attachment.contentType,
    "Content-Disposition": `attachment; filename="${attachment.fileName}"`,
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "private, no-store",
  });
  res.send(attachment.data);
}));

router.get("/audit", requireRoles("admin", "reviewer"), asyncHandler(async (req, res) => {
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit ?? "50", 10) || 50));
  const page = Math.max(1, Number.parseInt(req.query.page ?? "1", 10) || 1);
  const [data, total] = await Promise.all([
    AuditHistory.find().sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    AuditHistory.countDocuments(),
  ]);
  res.json({ data, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
}));

router.post("/accounts", requireRoles("admin"), asyncHandler(async (req, res) => {
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  const role = req.body?.role;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 12 || password.length > 200) {
    throw new HttpError(400, "Provide a valid email and a password of at least 12 characters.");
  }
  if (!["admin", "editor", "reviewer"].includes(role)) throw new HttpError(400, "Choose a valid account role.");
  const user = await AdminUser.create({ email, passwordHash: await AdminUser.hashPassword(password), role });
  await writeAudit(req, "create_account", "admin_accounts", user.id, undefined, { id: user.id, email: user.email, role: user.role });
  res.status(201).json({ id: user.id, email: user.email, role: user.role });
}));

router.get("/:resource", requireRoles("admin", "editor", "reviewer"), asyncHandler(async (req, res) => {
  const Model = getModel(req.params.resource);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit ?? "50", 10) || 50));
  const page = Math.max(1, Number.parseInt(req.query.page ?? "1", 10) || 1);
  const filter = {};
  if (["Unverified", "Verified", "Rejected", "Expired"].includes(req.query.status)) filter.status = req.query.status;
  const [data, total] = await Promise.all([
    Model.find(filter).sort({ updatedAt: -1 }).skip((page - 1) * limit).limit(limit),
    Model.countDocuments(filter),
  ]);
  res.json({ data, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
}));

router.post("/:resource", ...editableRoles, asyncHandler(async (req, res) => {
  const Model = getModel(req.params.resource);
  const input = cleanInput(req.body, { creating: req.params.resource !== "sources" });
  await validateVillageReference(req.params.resource, input);
  const record = new Model(input);
  await record.validate();
  await record.save();
  await writeAudit(req, "create", req.params.resource, record.id, undefined, safeSnapshot(record));
  res.status(201).json(record);
}));

router.post("/:resource/import", ...editableRoles, upload.single("file"), asyncHandler(async (req, res) => {
  const Model = getModel(req.params.resource);
  if (req.params.resource === "sources") throw new HttpError(400, "CSV import is only available for record types.");
  if (!req.file) throw new HttpError(400, "Choose a CSV file to import.");
  const parsedRows = await new Promise((resolve, reject) => {
    const rows = [];
    Readable.from([req.file.buffer])
      .pipe(csvParser({ strict: true, maxRowBytes: 64 * 1024 }))
      .on("data", (row) => {
        if (rows.length >= 500) {
          reject(new HttpError(413, "A CSV import can contain at most 500 records."));
          return;
        }
        rows.push(row);
      })
      .on("error", reject)
      .on("end", () => resolve(rows));
  });
  if (!parsedRows.length) throw new HttpError(400, "The CSV has no data rows.");

  const imported = [];
  const errors = [];
  for (const [index, row] of parsedRows.entries()) {
    try {
      const record = new Model(cleanInput(row, { creating: true }));
      await record.validate();
      await record.save();
      imported.push(record);
      await writeAudit(req, "csv_import", req.params.resource, record.id, undefined, safeSnapshot(record));
    } catch (error) {
      errors.push({ row: index + 2, message: error.message.slice(0, 200) });
    }
  }
  res.status(201).json({ imported: imported.length, rejected: errors.length, errors });
}));

router.patch("/:resource/:id", ...editableRoles, asyncHandler(async (req, res) => {
  const Model = getModel(req.params.resource);
  const record = await Model.findById(req.params.id);
  if (!record) throw new HttpError(404, "Record not found.");
  const before = safeSnapshot(record);
  const patch = cleanInput(req.body);
  await validateVillageReference(req.params.resource, patch);
  for (const [key, value] of Object.entries(patch)) {
    if (!record.schema.path(key)) throw new HttpError(400, `Unknown field: ${key}`);
    record.set(key, value);
  }
  if (Object.keys(patch).some((key) => key === "coordinates" || key.startsWith("coordinates."))) {
    if (record.coordinates) {
      record.coordinates.status = "Unverified";
      record.coordinates.verifiedAt = undefined;
      record.coordinates.verifiedBy = undefined;
    }
  }
  if (resetVerificationOnEdit.has(req.params.resource) && Object.keys(patch).length > 0) {
    record.status = "Unverified";
    record.verifiedAt = undefined;
  }
  await record.validate();
  await record.save();
  await writeAudit(req, "update", req.params.resource, record.id, before, safeSnapshot(record));
  res.json(record);
}));

router.post("/:resource/:id/approve", ...reviewRoles, asyncHandler(async (req, res) => {
  const Model = getModel(req.params.resource);
  const record = await Model.findById(req.params.id);
  if (!record) throw new HttpError(404, "Record not found.");
  const before = safeSnapshot(record);
  try {
    if (req.params.resource === "sources") {
      await resolveSafeHttpsUrl(record.url);
      record.status = "Active";
    } else {
      await resolveSafeHttpsUrl(record.sourceLink);
      if (record.officialLink) await resolveSafeHttpsUrl(record.officialLink);
      record.status = "Verified";
      record.verifiedAt = new Date();
      record.lastUpdated = record.verifiedAt;
    }
  } catch (error) {
    throw new HttpError(400, `Cannot verify this record's source: ${error.message}`);
  }
  await record.validate();
  await record.save();
  await writeAudit(req, "approve", req.params.resource, record.id, before, safeSnapshot(record), req.body?.reason);
  res.json(record);
}));

router.post("/:resource/:id/reject", ...reviewRoles, asyncHandler(async (req, res) => {
  const Model = getModel(req.params.resource);
  const record = await Model.findById(req.params.id);
  if (!record) throw new HttpError(404, "Record not found.");
  const before = safeSnapshot(record);
  record.status = req.params.resource === "sources" ? "Inactive" : "Rejected";
  await record.save();
  await writeAudit(req, "reject", req.params.resource, record.id, before, safeSnapshot(record), req.body?.reason);
  res.json(record);
}));

router.post("/:resource/:id/verify-link", ...reviewRoles, asyncHandler(async (req, res) => {
  const Model = getModel(req.params.resource);
  const record = await Model.findById(req.params.id);
  if (!record) throw new HttpError(404, "Record not found.");
  const before = safeSnapshot(record);
  const result = await checkOfficialLink(record.sourceLink ?? record.url);
  record.linkCheckStatus = result.status;
  record.linkCheckMessage = result.message;
  record.linkCheckedAt = new Date();
  await record.save();
  await writeAudit(req, "manual_link_check", req.params.resource, record.id, before, safeSnapshot(record));
  res.json({ record, check: result });
}));

router.post("/:resource/:id/verify-coordinates", requireRoles("admin"), asyncHandler(async (req, res) => {
  if (!["centres", "villages"].includes(req.params.resource)) {
    throw new HttpError(404, "Coordinate verification is not available for this resource.");
  }
  const Model = getModel(req.params.resource);
  const record = await Model.findById(req.params.id);
  if (!record) throw new HttpError(404, "Record not found.");
  if (req.params.resource === "villages" && record.status !== "Verified") {
    throw new HttpError(409, "Verify the village source before verifying its coordinates.");
  }
  if (
    !record.coordinates ||
    !Number.isFinite(record.coordinates.latitude) ||
    !Number.isFinite(record.coordinates.longitude) ||
    record.coordinates.latitude < -90 ||
    record.coordinates.latitude > 90 ||
    record.coordinates.longitude < -180 ||
    record.coordinates.longitude > 180
  ) {
    throw new HttpError(400, "Enter valid coordinates before verifying them.");
  }
  const before = safeSnapshot(record);
  record.coordinates.status = "Verified";
  record.coordinates.verifiedAt = new Date();
  record.coordinates.verifiedBy = req.user.id;
  await record.validate();
  await record.save();
  await writeAudit(req, "verify_coordinates", req.params.resource, record.id, before, safeSnapshot(record), req.body?.reason);
  res.json(record);
}));

router.delete("/:resource/:id", ...editableRoles, asyncHandler(async (req, res) => {
  const Model = getModel(req.params.resource);
  const record = await Model.findById(req.params.id);
  if (!record) throw new HttpError(404, "Record not found.");
  const before = safeSnapshot(record);
  await record.deleteOne();
  await writeAudit(req, "delete", req.params.resource, record.id, before, undefined, req.body?.reason);
  res.status(204).end();
}));

export default router;
