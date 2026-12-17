import { Router } from "express";
import rateLimit from "express-rate-limit";
import { resourceModels, searchableFields } from "../models/index.js";
import { buildPublicFilter, parsePagination } from "../lib/query.js";
import { asyncHandler, HttpError } from "../lib/http.js";
import { sanitizePublicRecord } from "../lib/publicRecord.js";

const router = Router();
router.use(rateLimit({
  windowMs: 60 * 1000,
  limit: 120,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many public data requests. Try again shortly." },
}));

for (const [resource, Model] of Object.entries(resourceModels)) {
  router.get(`/${resource}`, asyncHandler(async (req, res) => {
    const { page, limit, skip } = parsePagination(req.query);
    const extraFilters = resource === "news-events"
      ? ["category", "mandal", "village", "notificationType"]
      : resource === "centres" || resource === "villages"
        ? ["district", "mandal", "category"]
        : ["mandal", "category"];
    const filter = buildPublicFilter(
      req.query,
      searchableFields[resource],
      extraFilters,
    );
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
    res.json({
      data: data.map((record) => sanitizePublicRecord(resource, record)),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      lastUpdated: data.reduce((latest, item) => item.lastUpdated > latest ? item.lastUpdated : latest, null),
    });
  }));

  router.get(`/${resource}/:id`, asyncHandler(async (req, res) => {
    const filter = buildPublicFilter({}, searchableFields[resource]);
    filter._id = req.params.id;
    const record = await Model.findOne(filter).lean();
    if (!record) throw new HttpError(404, "Information currently unavailable. Please visit the official website.");
    res.json(sanitizePublicRecord(resource, record));
  }));
}

export default router;
