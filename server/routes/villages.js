import { Router } from "express";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";
import {
  Village,
  VillageProject,
  VillageReport,
  VillageService,
} from "../models/index.js";
import { asyncHandler, HttpError } from "../lib/http.js";
import { buildPublicFilter, parsePagination } from "../lib/query.js";
import { sanitizePublicRecord } from "../lib/publicRecord.js";

const router = Router();
const villageSearchFields = ["name", "teluguName", "mandal", "gramPanchayat", "lgdCode", "sourceCode", "district", "state"];
const serviceSearchFields = ["name", "details", "category", "mandal"];
const projectSearchFields = ["name", "category", "location", "mandal"];
const reportSearchFields = ["title", "description", "category", "mandal"];
const unavailableMessage = "Verified village information is currently unavailable.";
const requestLimit = rateLimit({
  windowMs: 60 * 1000,
  limit: 120,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many village data requests. Try again shortly." },
});
router.use(requestLimit);

function requireObjectId(value) {
  if (!mongoose.Types.ObjectId.isValid(value) || !/^[a-f\d]{24}$/i.test(value)) {
    throw new HttpError(404, unavailableMessage);
  }
}

function publicFilter(query, fields, extras = []) {
  return buildPublicFilter(query, fields, extras);
}

function cleanVillage(village) {
  return sanitizePublicRecord("villages", village);
}

function cleanRecord(resource, record) {
  return sanitizePublicRecord(resource, record);
}

async function findVillage(id) {
  requireObjectId(id);
  const filter = publicFilter({}, villageSearchFields);
  filter._id = id;
  const village = await Village.findOne(filter).lean();
  if (!village) throw new HttpError(404, unavailableMessage);
  return village;
}

async function relatedRecords(Model, resource, fields, villageId) {
  const filter = publicFilter({}, fields);
  filter.villageId = villageId;
  return Model.find(filter).sort({ lastUpdated: -1, _id: 1 }).limit(100).lean();
}

router.get("/", asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = publicFilter(req.query, villageSearchFields, ["district", "mandal"]);
  const [records, total] = await Promise.all([
    Village.find(filter).sort({ name: 1, _id: 1 }).skip(skip).limit(limit).lean(),
    Village.countDocuments(filter),
  ]);
  res.json({
    data: records.map(cleanVillage),
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    lastUpdated: records.reduce((latest, item) => item.lastUpdated > latest ? item.lastUpdated : latest, null),
    source: "Authorized village records",
  });
}));

router.get("/:id/dashboard", asyncHandler(async (req, res) => {
  const village = await findVillage(req.params.id);
  const [services, projects, reports] = await Promise.all([
    relatedRecords(VillageService, "village-services", serviceSearchFields, village._id),
    relatedRecords(VillageProject, "village-projects", projectSearchFields, village._id),
    relatedRecords(VillageReport, "village-reports", reportSearchFields, village._id),
  ]);
  const allRecords = [village, ...services, ...projects, ...reports];
  const lastUpdated = allRecords.reduce(
    (latest, item) => item.lastUpdated && (!latest || item.lastUpdated > latest) ? item.lastUpdated : latest,
    null,
  );
  res.json({
    village: cleanVillage(village),
    services: services.map((record) => cleanRecord("village-services", record)),
    projects: projects.map((record) => cleanRecord("village-projects", record)),
    reports: reports.map((record) => cleanRecord("village-reports", record)),
    lastUpdated,
  });
}));

router.get("/:id/services", asyncHandler(async (req, res) => {
  const village = await findVillage(req.params.id);
  const services = await relatedRecords(VillageService, "village-services", serviceSearchFields, village._id);
  res.json({
    data: services.map((record) => cleanRecord("village-services", record)),
    lastUpdated: services.reduce((latest, item) => item.lastUpdated > latest ? item.lastUpdated : latest, null),
  });
}));

router.get("/:id", asyncHandler(async (req, res) => {
  const village = await findVillage(req.params.id);
  res.json(cleanVillage(village));
}));

export default router;
