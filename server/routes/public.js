import { Router } from "express";
import rateLimit from "express-rate-limit";
import { Centre, resourceModels, searchableFields } from "../models/index.js";
import { buildPublicFilter, parsePagination } from "../lib/query.js";
import { asyncHandler, HttpError } from "../lib/http.js";
import { sanitizePublicRecord } from "../lib/publicRecord.js";
import { attachNewsImages } from "../services/newsImages.js";
import { getOfficialDistrictNews } from "../services/officialDistrictNews.js";

const router = Router();
router.use(rateLimit({
  windowMs: 60 * 1000,
  limit: 120,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many public data requests. Try again shortly." },
}));

function centreFilters(query, includeSearch = true) {
  const searchQuery = includeSearch ? query : { ...query, search: "" };
  const filters = buildPublicFilter(
    searchQuery,
    includeSearch ? searchableFields.centres : [],
    ["district", "mandal", "category", "village"],
  );
  filters.active = { $ne: false };
  return filters;
}

function centreOptions(values) {
  return [...new Set(values.filter((value) => typeof value === "string" && value.trim()).map((value) => value.trim()))]
    .sort((left, right) => left.localeCompare(right));
}

function distanceKm(from, to) {
  const radians = (value) => value * Math.PI / 180;
  const latDelta = radians(to.latitude - from.latitude);
  const lonDelta = radians(to.longitude - from.longitude);
  const a = Math.sin(latDelta / 2) ** 2
    + Math.cos(radians(from.latitude)) * Math.cos(radians(to.latitude)) * Math.sin(lonDelta / 2) ** 2;
  return 6371.0088 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

router.get("/centres/facets", asyncHandler(async (req, res) => {
  const filter = centreFilters(req.query, false);
  const [categories, mandals, villages] = await Promise.all([
    Centre.distinct("category", filter),
    Centre.distinct("mandal", filter),
    Centre.distinct("village", filter),
  ]);
  res.json({
    categories: centreOptions(categories),
    mandals: centreOptions(mandals),
    villages: centreOptions(villages),
  });
}));

router.get("/centres/nearby", asyncHandler(async (req, res) => {
  const latitudeValue = typeof req.query.latitude === "string" ? req.query.latitude.trim() : "";
  const longitudeValue = typeof req.query.longitude === "string" ? req.query.longitude.trim() : "";
  const coordinatePattern = /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/;
  const latitude = Number(latitudeValue);
  const longitude = Number(longitudeValue);
  if (!coordinatePattern.test(latitudeValue) || !Number.isFinite(latitude) || latitude < -90 || latitude > 90
    || !coordinatePattern.test(longitudeValue) || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    throw new HttpError(400, "Provide valid latitude and longitude coordinates.");
  }

  const { page, limit, skip } = parsePagination(req.query);
  const filter = centreFilters(req.query);
  filter["coordinates.status"] = "Verified";
  filter["coordinates.verifiedAt"] = { $lte: new Date() };
  const records = await Centre.find(filter).lean();
  const origin = { latitude, longitude };
  const sorted = records
    .filter((record) => Number.isFinite(record.coordinates?.latitude)
      && Number.isFinite(record.coordinates?.longitude)
      && record.coordinates.latitude >= -90 && record.coordinates.latitude <= 90
      && record.coordinates.longitude >= -180 && record.coordinates.longitude <= 180
      && record.coordinates.verifiedAt)
    .map((record) => ({
      record,
      distanceKm: distanceKm(origin, record.coordinates),
    }))
    .sort((left, right) => left.distanceKm - right.distanceKm);
  const selected = sorted.slice(skip, skip + limit);
  const data = selected.map(({ record, distanceKm: distance }) => ({
    ...sanitizePublicRecord("centres", record),
    distanceKm: distance,
  }));
  res.json({
    data,
    pagination: { page, limit, total: sorted.length, pages: Math.ceil(sorted.length / limit) },
    lastUpdated: selected.reduce((latest, item) => item.record.lastUpdated > latest ? item.record.lastUpdated : latest, null),
  });
}));

router.get("/news-events/official-live", asyncHandler(async (_req, res) => {
  let feed;
  try {
    feed = await getOfficialDistrictNews();
  } catch (error) {
    console.error("Could not load official district news:", error);
    throw new HttpError(502, "Official district updates are temporarily unavailable.");
  }
  res.set("Cache-Control", "no-store");
  res.json(feed);
}));

for (const [resource, Model] of Object.entries(resourceModels)) {
  router.get(`/${resource}`, asyncHandler(async (req, res) => {
    const { page, limit, skip } = parsePagination(req.query);
    const extraFilters = resource === "news-events"
      ? ["category", "mandal", "village", "notificationType"]
      : resource === "centres" || resource === "villages"
        ? resource === "centres" ? ["district", "mandal", "category", "village"] : ["district", "mandal", "category"]
        : ["mandal", "category"];
    const filter = resource === "centres"
      ? centreFilters(req.query)
      : buildPublicFilter(req.query, searchableFields[resource], extraFilters);
    if (resource === "news-events") {
      const kind = typeof req.query.kind === "string" ? req.query.kind : "";
      if (kind === "events") filter.kind = { $in: ["News", "Announcement"] };
      else if (kind === "notifications") filter.kind = "Notification";
      else if (kind) throw new HttpError(400, "Choose a valid news record type.");

      const date = typeof req.query.date === "string" ? req.query.date : "";
      if (date) {
        const start = new Date(`${date}T00:00:00.000Z`);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(start.getTime()) || start.toISOString().slice(0, 10) !== date) {
          throw new HttpError(400, "Choose a valid event date.");
        }
        const end = new Date(start);
        end.setUTCDate(end.getUTCDate() + 1);
        filter.eventDate = { $gte: start, $lt: end };
      }
    }
    if (["village-services", "village-projects", "village-reports"].includes(resource)
      && typeof req.query.villageId === "string" && req.query.villageId.trim()) {
      filter.villageId = req.query.villageId.trim();
    }
    const sort = resource === "news-events"
      ? { latest: -1, eventDate: -1, lastUpdated: -1, _id: 1 }
      : { lastUpdated: -1, _id: 1 };
    const [data, total] = await Promise.all([
      Model.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      Model.countDocuments(filter),
    ]);
    const enriched = resource === "news-events" ? await attachNewsImages(data) : data;
    res.json({
      data: enriched.map((record) => sanitizePublicRecord(resource, record)),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      lastUpdated: data.reduce((latest, item) => item.lastUpdated > latest ? item.lastUpdated : latest, null),
    });
  }));

  router.get(`/${resource}/:id`, asyncHandler(async (req, res) => {
    const filter = buildPublicFilter({}, searchableFields[resource]);
    if (resource === "centres") filter.active = { $ne: false };
    filter._id = req.params.id;
    let record = await Model.findOne(filter).lean();
    if (!record) throw new HttpError(404, "Information currently unavailable. Please visit the official website.");
    if (resource === "news-events") [record] = await attachNewsImages([record]);
    res.json(sanitizePublicRecord(resource, record));
  }));
}

export default router;
