import test from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import { createServer } from "node:http";
import { createApp } from "../app.js";
import { AdminUser, AuditHistory, NewsEvent, NewsImage } from "../models/index.js";

const config = {
  jwtSecret: "test-secret-that-is-long-enough-to-pass-config",
  tokenTtl: "15m",
  corsOrigin: "http://localhost:5173",
};

function token(role = "editor") {
  return jwt.sign({ sub: "507f1f77bcf86cd799439011", role, tokenVersion: 0 }, config.jwtSecret, {
    expiresIn: "15m",
    issuer: "mana-alluri-skills-api",
    audience: "mana-alluri-admin",
  });
}

async function startServer() {
  const server = createServer(createApp(config));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return { server, port: server.address().port };
}

async function stopServer(server) {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
}

test("public news API filters only verified events and applies a UTC date range", async () => {
  const originalFind = NewsEvent.find;
  const originalCount = NewsEvent.countDocuments;
  let receivedFilter;
  let receivedSort;
  NewsEvent.find = (filter) => {
    receivedFilter = filter;
    return {
      sort(value) { receivedSort = value; return this; },
      skip() { return this; },
      limit() { return this; },
      lean: async () => [{
        _id: "507f1f77bcf86cd799439012",
        title: "District health programme",
        kind: "News",
        category: "health",
        sourceName: "District administration",
        sourceLink: "https://example.gov.in/news",
        status: "Verified",
        verifiedAt: new Date("2026-12-12T10:00:00.000Z"),
        eventDate: new Date("2026-12-13T04:30:00.000Z"),
      }],
    };
  };
  NewsEvent.countDocuments = async () => 1;
  const { server, port } = await startServer();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/news-events?kind=events&category=health&date=2026-12-13&mandal=Paderu`);
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(receivedFilter.status, "Verified");
    assert.deepEqual(receivedFilter.kind, { $in: ["News", "Announcement"] });
    assert.equal(receivedFilter.category, "health");
    assert.equal(receivedFilter.mandal, "Paderu");
    assert.equal(receivedFilter.eventDate.$gte.toISOString(), "2026-12-13T00:00:00.000Z");
    assert.equal(receivedFilter.eventDate.$lt.toISOString(), "2026-12-14T00:00:00.000Z");
    assert.equal(receivedSort.latest, -1);
    assert.equal(body.data[0].sourceName, "District administration");
    assert.equal(body.data[0].status, "Verified");
  } finally {
    NewsEvent.find = originalFind;
    NewsEvent.countDocuments = originalCount;
    await stopServer(server);
  }
});

test("invalid news dates are rejected and notifications use their own record type", async () => {
  const originalFind = NewsEvent.find;
  const originalCount = NewsEvent.countDocuments;
  let receivedFilter;
  NewsEvent.find = (filter) => {
    receivedFilter = filter;
    return {
      sort() { return this; },
      skip() { return this; },
      limit() { return this; },
      lean: async () => [],
    };
  };
  NewsEvent.countDocuments = async () => 0;
  const { server, port } = await startServer();

  try {
    const invalid = await fetch(`http://127.0.0.1:${port}/api/news-events?date=2026-02-31`);
    assert.equal(invalid.status, 400);

    const response = await fetch(`http://127.0.0.1:${port}/api/news-events?kind=notifications`);
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(receivedFilter.kind, "Notification");
    assert.deepEqual(body.data, []);
  } finally {
    NewsEvent.find = originalFind;
    NewsEvent.countDocuments = originalCount;
    await stopServer(server);
  }
});

test("public news records expose linked featured and gallery image metadata", async () => {
  const originalFind = NewsEvent.find;
  const originalCount = NewsEvent.countDocuments;
  const originalImageFind = NewsImage.find;
  const imageId = "507f1f77bcf86cd799439013";
  NewsEvent.find = () => ({
    sort() { return this; },
    skip() { return this; },
    limit() { return this; },
    lean: async () => [{
      _id: "507f1f77bcf86cd799439012",
      title: "Community health camp",
      kind: "News",
      category: "health",
      sourceName: "District administration",
      sourceLink: "https://example.gov.in/news",
      status: "Verified",
      imageIds: [imageId],
      featuredImageId: imageId,
    }],
  });
  NewsEvent.countDocuments = async () => 1;
  NewsImage.find = () => ({
    lean: async () => [{
      _id: imageId,
      category: "health",
      altText: "Health camp at the community centre",
      caption: "Medical examination",
      variants: [{ width: 480, height: 320, size: 12500, storageKey: `${imageId}-480.webp` }],
    }],
  });
  const { server, port } = await startServer();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/news-events?kind=events`);
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(body.data[0].featuredImage.altText, "Health camp at the community centre");
    assert.deepEqual(body.data[0].images.map((image) => image.id), [imageId]);
    assert.equal(body.data[0].featuredImage.variants[0].url, `/api/news-images/${imageId}/480`);
  } finally {
    NewsEvent.find = originalFind;
    NewsEvent.countDocuments = originalCount;
    NewsImage.find = originalImageFind;
    await stopServer(server);
  }
});

test("news records require a verifiable source and are created unverified", async () => {
  const invalid = new NewsEvent({
    title: "Missing source",
    category: "district",
    sourceName: "Official source",
  });
  await assert.rejects(invalid.validate(), /sourceLink/i);

  const originalAuthLookup = AdminUser.findById;
  const originalAuditCreate = AuditHistory.create;
  const originalSave = NewsEvent.prototype.save;
  const id = "507f1f77bcf86cd799439012";
  AdminUser.findById = () => ({
    select: async () => ({
      id: "507f1f77bcf86cd799439011",
      email: "editor@example.org",
      role: "editor",
      active: true,
      tokenVersion: 0,
    }),
  });
  AuditHistory.create = async () => ({});
  NewsEvent.prototype.save = async function saveRecord() { return this; };
  const { server, port } = await startServer();

  try {
    const unauthorized = await fetch(`http://127.0.0.1:${port}/api/admin/news-events`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Unauthorized", category: "district" }),
    });
    assert.equal(unauthorized.status, 401);

    const response = await fetch(`http://127.0.0.1:${port}/api/admin/news-events`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${token()}`,
      },
      body: JSON.stringify({
        kind: "Announcement",
        title: "Verified-source announcement",
        category: "district",
        description: "Public notice details.",
        sourceName: "District administration",
        sourceLink: "https://example.gov.in/notice",
      }),
    });
    const created = await response.json();
    assert.equal(response.status, 201);
    assert.equal(created.status, "Unverified");
    assert.equal(created.title, "Verified-source announcement");
  } finally {
    AdminUser.findById = originalAuthLookup;
    AuditHistory.create = originalAuditCreate;
    NewsEvent.prototype.save = originalSave;
    await stopServer(server);
  }
});

test("editing a verified news record invalidates its public verification", async () => {
  const originalAuthLookup = AdminUser.findById;
  const originalAuditCreate = AuditHistory.create;
  const originalFindById = NewsEvent.findById;
  const originalSave = NewsEvent.prototype.save;
  const id = "507f1f77bcf86cd799439012";
  AdminUser.findById = () => ({
    select: async () => ({
      id: "507f1f77bcf86cd799439011",
      email: "editor@example.org",
      role: "editor",
      active: true,
      tokenVersion: 0,
    }),
  });
  AuditHistory.create = async () => ({});
  const record = new NewsEvent({
    _id: id,
    kind: "News",
    title: "Original title",
    category: "district",
    sourceName: "District administration",
    sourceLink: "https://example.gov.in/news",
    status: "Verified",
    verifiedAt: new Date("2026-12-01T10:00:00.000Z"),
  });
  NewsEvent.findById = async () => record;
  NewsEvent.prototype.save = async function saveRecord() { return this; };
  const { server, port } = await startServer();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/admin/news-events/${id}`, {
      method: "PATCH",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${token()}`,
      },
      body: JSON.stringify({ title: "Updated title" }),
    });
    const updated = await response.json();
    assert.equal(response.status, 200);
    assert.equal(updated.title, "Updated title");
    assert.equal(updated.status, "Unverified");
    assert.equal(updated.verifiedAt, undefined);
  } finally {
    AdminUser.findById = originalAuthLookup;
    AuditHistory.create = originalAuditCreate;
    NewsEvent.findById = originalFindById;
    NewsEvent.prototype.save = originalSave;
    await stopServer(server);
  }
});
