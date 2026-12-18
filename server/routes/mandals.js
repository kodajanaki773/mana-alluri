import { Router } from "express";
import rateLimit from "express-rate-limit";
import { GramPanchayat, Mandal, Village } from "../models/index.js";
import { asyncHandler, HttpError } from "../lib/http.js";
import { parsePagination, buildPublicFilter } from "../lib/query.js";
import { sanitizePublicRecord } from "../lib/publicRecord.js";

const router = Router();
const district = "Alluri Sitharama Raju";
const state = "Andhra Pradesh";
const villageSearchFields = ["name", "teluguName", "mandal", "gramPanchayat", "lgdCode", "sourceCode"];
const mandalAliases = {
  "g-madugula": ["G. Madugula", "G Madugula", "G.Madugula"],
  pedabayalu: ["Pedabayalu", "Peda Bayalu", "PedaBayalu"],
};

function addMandalVillageFilters(filter, records, includeUnverified) {
  filter.district = district;
  filter.state = state;
  filter.mandal = { $in: records.flatMap((mandal) => mandalAliases[mandal.key] ?? [mandal.name]) };
  if (includeUnverified) filter.status = { $in: ["Verified", "Unverified"] };
  return filter;
}

function cleanMandalVillage(record, records) {
  const mandal = records.find((item) =>
    (mandalAliases[item.key] ?? [item.name]).some((alias) => alias.toLocaleLowerCase() === record.mandal.toLocaleLowerCase()),
  );
  return {
    ...sanitizePublicRecord("villages", record),
    ...(mandal ? { mandal: mandal.name } : {}),
  };
}

function cleanGramPanchayat(record, mandals) {
  const mandal = mandals.find((item) => item.key === record.mandalKey);
  return {
    id: record._id?.toString(),
    key: record.key,
    name: record.name,
    mandalKey: record.mandalKey,
    mandal: mandal?.name ?? record.mandal,
    district: record.district,
    state: record.state,
    status: record.status,
    sourceName: record.sourceName,
    lastUpdated: record.updatedAt,
  };
}

router.use(rateLimit({
  windowMs: 60 * 1000,
  limit: 120,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many mandal directory requests. Try again shortly." },
}));

router.get("/", asyncHandler(async (req, res) => {
  const filter = { district, state };
  const search = typeof req.query.search === "string" ? req.query.search.trim().slice(0, 100) : "";
  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = ["name", "teluguName"].map((field) => ({ [field]: { $regex: escaped, $options: "i" } }));
  }
  const data = await Mandal.find(filter).sort({ order: 1, name: 1 }).lean();
  res.json({
    data: data.map(({ _id, key, name, teluguName, order, sourceName, updatedAt }) => ({
      id: _id?.toString(),
      key,
      name,
      teluguName,
      district,
      state,
      order,
      sourceName,
      lastUpdated: updatedAt,
    })),
    district,
    state,
  });
}));

router.get("/search/gram-panchayats", asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const search = typeof req.query.search === "string" ? req.query.search.trim().slice(0, 100) : "";
  const filter = { district, state, status: { $in: ["Verified", "Unverified"] } };
  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.name = { $regex: escaped, $options: "i" };
  }
  const [records, total, mandals] = await Promise.all([
    GramPanchayat.find(filter).sort({ mandalKey: 1, name: 1 }).skip(skip).limit(limit).lean(),
    GramPanchayat.countDocuments(filter),
    Mandal.find({ district, state }).lean(),
  ]);
  res.json({
    data: records.map((record) => cleanGramPanchayat(record, mandals)),
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
}));

router.get("/search/villages", asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const includeUnverified = req.query.includeUnverified === "true";
  const mandals = await Mandal.find({ district, state }).sort({ order: 1 }).lean();
  const filter = addMandalVillageFilters(
    buildPublicFilter(req.query, villageSearchFields),
    mandals,
    includeUnverified,
  );
  const [records, total] = await Promise.all([
    Village.find(filter).sort({ name: 1, _id: 1 }).skip(skip).limit(limit).lean(),
    Village.countDocuments(filter),
  ]);
  res.json({
    data: records.map((record) => cleanMandalVillage(record, mandals)),
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    lastUpdated: records.reduce((latest, item) => item.lastUpdated > latest ? item.lastUpdated : latest, null),
    source: includeUnverified
      ? "Verified and user-supplied village records; check each record's status"
      : "Admin-verified village records",
  });
}));

router.get("/:key/gram-panchayats", asyncHandler(async (req, res) => {
  const key = req.params.key.trim().toLowerCase();
  if (!/^[a-z0-9-]{2,100}$/.test(key)) throw new HttpError(404, "Mandal not found.");
  const mandal = await Mandal.findOne({ key, district, state }).lean();
  if (!mandal) throw new HttpError(404, "Mandal not found.");
  const records = await GramPanchayat.find({
    mandalKey: key,
    district,
    state,
    status: { $in: ["Verified", "Unverified"] },
  }).sort({ name: 1 }).lean();
  res.json({
    data: records.map((record) => cleanGramPanchayat(record, [mandal])),
    source: "User-supplied Gram Panchayat names; check each record's status",
  });
}));

router.get("/:key/villages", asyncHandler(async (req, res) => {
  const key = req.params.key.trim().toLowerCase();
  if (!/^[a-z0-9-]{2,100}$/.test(key)) throw new HttpError(404, "Mandal not found.");
  const mandal = await Mandal.findOne({ key, district, state }).lean();
  if (!mandal) throw new HttpError(404, "Mandal not found.");

  const { page, limit, skip } = parsePagination(req.query);
  const includeUnverified = req.query.includeUnverified === "true";
  const filter = buildPublicFilter(req.query, villageSearchFields);
  addMandalVillageFilters(filter, [mandal], includeUnverified);
  const [records, total] = await Promise.all([
    Village.find(filter).sort({ name: 1, _id: 1 }).skip(skip).limit(limit).lean(),
    Village.countDocuments(filter),
  ]);
  res.json({
    data: records.map((record) => cleanMandalVillage(record, [mandal])),
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    lastUpdated: records.reduce((latest, item) => item.lastUpdated > latest ? item.lastUpdated : latest, null),
    source: includeUnverified
      ? "Verified and user-supplied village records; check each record's status"
      : "Admin-verified village records",
  });
}));

export default router;
