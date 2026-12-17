const MAX_LIMIT = 100;

export function parsePagination(query) {
  const page = Math.max(1, Number.parseInt(query.page ?? "1", 10) || 1);
  const limit = Math.min(MAX_LIMIT, Math.max(1, Number.parseInt(query.limit ?? "20", 10) || 20));
  return { page, limit, skip: (page - 1) * limit };
}

export function buildPublicFilter(query, searchableFields, extraFilters = []) {
  const filter = { status: "Verified" };
  const now = new Date();
  const expiryFields = ["deadline", "lastDate", "expiresAt"];
  const expiryConditions = expiryFields.map((field) => ({
    $or: [{ [field]: { $exists: false } }, { [field]: null }, { [field]: { $gte: now } }],
  }));
  filter.$and = expiryConditions;

  const search = typeof query.search === "string" ? query.search.trim().slice(0, 100) : "";
  if (search) {
    filter.$and.push({
      $or: searchableFields.map((field) => ({ [field]: { $regex: escapeRegex(search), $options: "i" } })),
    });
  }

  for (const field of extraFilters) {
    const value = typeof query[field] === "string" ? query[field].trim().slice(0, 100) : "";
    if (value) filter[field] = value;
  }

  return filter;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
