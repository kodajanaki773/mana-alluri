import { Router } from "express";
import { Scheme } from "../models/index.js";
import { buildPublicFilter, parsePagination } from "../lib/query.js";
import { asyncHandler, HttpError } from "../lib/http.js";

const router = Router();
const categories = new Set([
  "Agriculture",
  "Education",
  "Healthcare",
  "Tribal Welfare",
  "Women Welfare",
  "Pension",
  "Housing",
  "Employment and Skill Development",
  "Health",
  "Women and Child",
  "Financial Inclusion",
  "Entrepreneurship",
  "Employment",
  "Social Security",
  "Rural Development",
]);
const beneficiaries = new Set([
  "Farmers",
  "Students",
  "Women",
  "Tribal Communities",
  "Senior Citizens",
  "Disabled Persons",
  "General Public",
]);
const searchFields = ["name", "description", "category", "department", "beneficiaries", "keywords"];

function publicScheme(record) {
  const { _id, __v, ...scheme } = record;
  return { ...scheme, id: scheme.slug ?? _id?.toString() };
}

router.get("/", asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = buildPublicFilter(req.query, searchFields);
  const category = typeof req.query.category === "string" ? req.query.category.trim().slice(0, 100) : "";
  const beneficiary = typeof req.query.beneficiary === "string" ? req.query.beneficiary.trim().slice(0, 100) : "";
  if (category && category !== "All") {
    if (!categories.has(category)) throw new HttpError(400, "The selected scheme category is not supported.");
    filter.category = category;
  }
  if (beneficiary) {
    if (!beneficiaries.has(beneficiary)) throw new HttpError(400, "The selected beneficiary group is not supported.");
    filter.beneficiaries = beneficiary;
  }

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
  if (!/^[a-z0-9-]{1,120}$/.test(id)) throw new HttpError(400, "The scheme identifier is invalid.");
  const record = await Scheme.findOne({ slug: id, status: "Verified" }).lean();
  if (!record) throw new HttpError(404, "Scheme information is unavailable. Please visit the official website.");
  res.json(publicScheme(record));
}));

export default router;
