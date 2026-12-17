import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { createApp } from "../app.js";
import { Scheme } from "../models/index.js";

function startServer() {
  const server = createServer(createApp({
    jwtSecret: "test-secret-that-is-long-enough-to-pass-config",
    tokenTtl: "15m",
    corsOrigin: "http://localhost:5173",
  }));
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => {
    resolve({ server, port: server.address().port });
  }));
}

test("public schemes endpoint searches verified records and applies category filters", async () => {
  const originalFind = Scheme.find;
  const originalCount = Scheme.countDocuments;
  let receivedFilter;
  const scheme = {
    _id: "507f1f77bcf86cd799439011",
    slug: "pm-kisan-samman-nidhi",
    name: "PM Kisan Samman Nidhi",
    status: "Verified",
  };
  Scheme.find = (filter) => {
    receivedFilter = filter;
    return {
      sort() { return this; },
      skip() { return this; },
      limit() { return this; },
      lean: async () => [scheme],
    };
  };
  Scheme.countDocuments = async () => 1;
  const { server, port } = await startServer();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/schemes?search=Kisan&category=Agriculture`);
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(body.data[0].id, scheme.slug);
    assert.equal(body.data[0].name, scheme.name);
    assert.equal("_id" in body.data[0], false);
    assert.equal(receivedFilter.status, "Verified");
    assert.equal(receivedFilter.category, "Agriculture");
    assert.equal(body.pagination.total, 1);
  } finally {
    Scheme.find = originalFind;
    Scheme.countDocuments = originalCount;
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
});

test("public scheme detail resolves by slug and excludes unverified records", async () => {
  const originalFindOne = Scheme.findOne;
  let receivedFilter;
  Scheme.findOne = (filter) => {
    receivedFilter = filter;
    return { lean: async () => ({
      _id: "507f1f77bcf86cd799439011",
      slug: "pm-kisan-samman-nidhi",
      name: "PM Kisan Samman Nidhi",
      status: "Verified",
    }) };
  };
  const { server, port } = await startServer();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/schemes/PM-Kisan-Samman-Nidhi`);
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(body.id, "pm-kisan-samman-nidhi");
    assert.deepEqual(receivedFilter, { slug: "pm-kisan-samman-nidhi", status: "Verified" });
  } finally {
    Scheme.findOne = originalFindOne;
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
});

test("scheme detail returns 404 when no verified scheme exists", async () => {
  const originalFindOne = Scheme.findOne;
  Scheme.findOne = () => ({ lean: async () => null });
  const { server, port } = await startServer();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/schemes/not-a-scheme`);
    const body = await response.json();
    assert.equal(response.status, 404);
    assert.match(body.error, /official website/);
  } finally {
    Scheme.findOne = originalFindOne;
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
});
