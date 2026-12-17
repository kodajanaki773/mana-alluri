import { Router } from "express";
import { Scheme } from "../models/index.js";
import { buildPublicFilter, parsePagination } from "../lib/query.js";
import { asyncHandler, HttpError } from "../lib/http.js";

const router = Router();

function publicScheme(record) {
  const { _id, __v, ...scheme } = record;
  return { ...scheme, id: scheme.slug ?? _id?.toString() };
}

router.get("/", asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = buildPublicFilter(req.query, ["name", "description", "category", "department"]);
  const category = typeof req.query.category === "string" ? req.query.category.trim().slice(0, 100) : "";
  if (category && category !== "All") filter.category = category;

  const [records, total] = await Promise.all([
    Scheme.find(filter).sort({ name: 1, _id: 1 }).skip(skip).limit(limit).lean(),
    Scheme.countDocuments(filter),
  ]);
  res.json({
    data: records.map(publicScheme),
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
}));

router.get("/:id", asyncHandler(async (req, res) => {
  const id = req.params.id.trim().toLowerCase();
  const record = await Scheme.findOne({ slug: id, status: "Verified" }).lean();
  if (!record) throw new HttpError(404, "Scheme information is unavailable. Please visit the official website.");
  res.json(publicScheme(record));
}));

export default router;
