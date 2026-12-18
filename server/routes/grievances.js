import { randomBytes } from "node:crypto";
import { Router } from "express";
import multer from "multer";
import rateLimit from "express-rate-limit";
import { Grievance } from "../models/index.js";
import { asyncHandler, HttpError } from "../lib/http.js";

const router = Router();
const statuses = ["Submitted", "Under Review", "Assigned", "In Progress", "Resolved", "Rejected"];
const allowedCategories = ["Water", "Roads", "Electricity", "Drainage", "Sanitation", "Education", "Health", "Ration/Pension", "Website Feedback", "Other"];
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 3 },
  fileFilter(_req, file, callback) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) {
      return callback(new HttpError(400, "Upload JPEG, PNG, or WebP images only."));
    }
    callback(null, true);
  },
});
const submitLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many submissions. Please try again later." },
});
const trackingLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many tracking requests. Please try again later." },
});

function createReference() {
  const date = new Date().toISOString().slice(2, 10).replaceAll("-", "");
  return `MA-${date}-${randomBytes(12).toString("hex").toUpperCase()}`;
}

function readText(value, field, maxLength, { required = true } = {}) {
  if (typeof value !== "string") {
    if (!required && (value === undefined || value === null || value === "")) return "";
    throw new HttpError(400, `${field} must be text.`);
  }
  const text = value.trim();
  if (required && !text) throw new HttpError(400, `${field} is required.`);
  if (text.length > maxLength) throw new HttpError(400, `${field} must be ${maxLength} characters or fewer.`);
  return text;
}

function publicGrievance(record) {
  const value = record.toObject ? record.toObject() : record;
  return {
    reference: value.reference,
    category: value.category,
    title: value.title || value.description?.slice(0, 120) || "",
    ...(value.district ? { district: value.district } : {}),
    mandal: value.mandal,
    ...(value.gramPanchayat ? { gramPanchayat: value.gramPanchayat } : {}),
    village: value.village,
    description: value.description,
    ...(value.department ? { department: value.department } : {}),
    ...(value.assignedOfficer ? { assignedOfficer: value.assignedOfficer } : {}),
    status: value.status,
    submittedAt: value.createdAt,
    statusHistory: (value.statusHistory ?? []).map(({ status, message, createdAt }) => ({ status, message, createdAt })),
  };
}

function hasExpectedImageSignature(file) {
  const bytes = file.buffer;
  if (file.mimetype === "image/jpeg") return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (file.mimetype === "image/png") return bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  return file.mimetype === "image/webp"
    && bytes.length >= 12
    && bytes.toString("ascii", 0, 4) === "RIFF"
    && bytes.toString("ascii", 8, 12) === "WEBP";
}

function safeFileName(file, index) {
  const name = file.originalname.split(/[\\/]/).pop()?.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
  return name || `evidence-${index + 1}`;
}

router.post("/", submitLimit, upload.array("images", 3), asyncHandler(async (req, res) => {
  const category = readText(req.body?.category, "Category", 60);
  if (!allowedCategories.includes(category)) throw new HttpError(400, "Choose a valid complaint category.");
  const description = readText(req.body?.description, "Description", 2000);
  const title = readText(req.body?.title ?? description.slice(0, 120), "Title", 120);
  const district = readText(req.body?.district, "District", 100, { required: false });
  const mandal = readText(req.body?.mandal, "Mandal", 100);
  const gramPanchayat = readText(req.body?.gramPanchayat, "Gram Panchayat", 120, { required: false });
  const village = readText(req.body?.village, "Village", 100);
  const reporterName = readText(req.body?.reporterName, "Name", 100, { required: false });
  const contact = readText(req.body?.contact, "Contact details", 30, { required: false });
  if (contact && !/^\+?[0-9()\-\s]{7,30}$/.test(contact)) {
    throw new HttpError(400, "Enter a valid phone number or leave contact details blank.");
  }
  const files = Array.isArray(req.files) ? req.files : [];
  if (files.some((file) => !hasExpectedImageSignature(file))) {
    throw new HttpError(400, "An uploaded file does not match its declared image type.");
  }

  const reference = createReference();
  const grievance = await Grievance.create({
    reference,
    category,
    title,
    ...(district ? { district } : {}),
    mandal,
    ...(gramPanchayat ? { gramPanchayat } : {}),
    village,
    description,
    ...(reporterName ? { reporterName } : {}),
    ...(contact ? { contact } : {}),
    attachments: files.map((file, index) => ({
      fileName: safeFileName(file, index),
      contentType: file.mimetype,
      size: file.size,
      data: file.buffer,
    })),
    status: "Submitted",
    statusHistory: [{
      status: "Submitted",
      message: "Your complaint has been stored in this application. It has not been submitted to government authorities.",
    }],
  });
  res.status(201).json({
    message: "Complaint stored in this application only; it has not been submitted to government authorities.",
    reference: grievance.reference,
    submittedAt: grievance.createdAt,
  });
}));

router.get("/:reference/history", trackingLimit, asyncHandler(async (req, res) => {
  const reference = req.params.reference.trim().toUpperCase();
  if (!/^MA-\d{6}-[A-F0-9]{24}$/.test(reference)) throw new HttpError(404, "Complaint not found. Check the reference and try again.");
  const grievance = await Grievance.findOne({ reference }).lean();
  if (!grievance) throw new HttpError(404, "Complaint not found. Check the reference and try again.");
  res.json({
    reference: grievance.reference,
    status: grievance.status,
    ...(grievance.district ? { district: grievance.district } : {}),
    mandal: grievance.mandal,
    ...(grievance.gramPanchayat ? { gramPanchayat: grievance.gramPanchayat } : {}),
    village: grievance.village,
    submittedAt: grievance.createdAt,
    statusHistory: (grievance.statusHistory ?? []).map(({ status, message, createdAt }) => ({ status, message, createdAt })),
  });
}));

router.get("/:reference", trackingLimit, asyncHandler(async (req, res) => {
  const reference = req.params.reference.trim().toUpperCase();
  if (!/^MA-\d{6}-[A-F0-9]{24}$/.test(reference)) throw new HttpError(404, "Complaint not found. Check the reference and try again.");
  const grievance = await Grievance.findOne({ reference }).lean();
  if (!grievance) throw new HttpError(404, "Complaint not found. Check the reference and try again.");
  res.json(publicGrievance(grievance));
}));

export { statuses as grievanceStatuses };
export default router;
