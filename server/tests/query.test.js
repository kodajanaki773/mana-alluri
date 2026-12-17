import test from "node:test";
import assert from "node:assert/strict";
import { buildPublicFilter, parsePagination } from "../lib/query.js";

test("pagination uses bounded positive values", () => {
  assert.deepEqual(parsePagination({ page: "-2", limit: "1000" }), { page: 1, limit: 100, skip: 0 });
  assert.deepEqual(parsePagination({ page: "3", limit: "10" }), { page: 3, limit: 10, skip: 20 });
});

test("public filters require verified, unexpired records and escape search input", () => {
  const filter = buildPublicFilter({ search: "a.*", mandal: "Paderu" }, ["name"], ["mandal"]);
  assert.equal(filter.status, "Verified");
  assert.equal(filter.mandal, "Paderu");
  assert.equal(filter.$and.length, 4);
  assert.equal(filter.$and[3].$or[0].name.$regex, "a\\.\\*");
});
