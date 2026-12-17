import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { createApp } from "../app.js";
import { Village, VillageProject, VillageReport, VillageService } from "../models/index.js";

const config = {
  jwtSecret: "test-secret-that-is-long-enough-to-pass-config",
  tokenTtl: "15m",
  corsOrigin: "http://localhost:5173",
};

async function startServer() {
  const server = createServer(createApp(config));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return { server, port: server.address().port };
}

async function stopServer(server) {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
}

function queryBuilder(value) {
  return {
    sort() { return this; },
    skip() { return this; },
    limit() { return this; },
    lean: async () => value,
  };
}

test("village directory exposes only verified entries and reports an honest empty state", async () => {
  const originalFind = Village.find;
  const originalCount = Village.countDocuments;
  let filter;
  Village.find = (input) => {
    filter = input;
    return queryBuilder([]);
  };
  Village.countDocuments = async () => 0;
  const { server, port } = await startServer();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/villages`);
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.deepEqual(body.data, []);
    assert.equal(filter.status, "Verified");
    assert.equal(body.pagination.total, 0);
    assert.equal(body.source, "Authorized village records");
  } finally {
    Village.find = originalFind;
    Village.countDocuments = originalCount;
    await stopServer(server);
  }
});

test("village dashboard returns verified sourced records and hides unverified coordinates", async () => {
  const originals = {
    villageFindOne: Village.findOne,
    servicesFind: VillageService.find,
    projectsFind: VillageProject.find,
    reportsFind: VillageReport.find,
  };
  const id = "507f1f77bcf86cd799439011";
  const receivedFilters = [];
  Village.findOne = (filter) => {
    assert.equal(filter.status, "Verified");
    return { lean: async () => ({
      _id: id,
      name: "Verified sample village",
      mandal: "Paderu",
      district: "Alluri Sitharama Raju",
      state: "Andhra Pradesh",
      pinCode: "531024",
      sourceName: "Local Government Directory",
      sourceLink: "https://lgdirectory.gov.in/",
      status: "Verified",
      lastUpdated: new Date("2026-03-01T10:00:00.000Z"),
      coordinates: {
        latitude: 17.2,
        longitude: 82.4,
        status: "Unverified",
        verifiedAt: null,
        verifiedBy: id,
      },
    }) };
  };
  const findRelated = (filter, result) => {
    receivedFilters.push(filter);
    return queryBuilder(result);
  };
  VillageService.find = (filter) => findRelated(filter, [{
    _id: "507f1f77bcf86cd799439012",
    villageId: id,
    category: "Water",
    name: "Public water service",
    details: "Service status supplied by the official source.",
    sourceName: "District Water Department",
    sourceLink: "https://example.gov.in/water",
    status: "Verified",
    lastUpdated: new Date("2026-03-02T10:00:00.000Z"),
  }]);
  VillageProject.find = (filter) => findRelated(filter, []);
  VillageReport.find = (filter) => findRelated(filter, []);
  const { server, port } = await startServer();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/villages/${id}/dashboard`);
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(body.village.sourceName, "Local Government Directory");
    assert.equal("coordinates" in body.village, false);
    assert.equal(body.services.length, 1);
    assert.equal(body.services[0].sourceName, "District Water Department");
    assert.ok(receivedFilters.every((filter) => filter.status === "Verified" && filter.villageId === id));
  } finally {
    Village.findOne = originals.villageFindOne;
    VillageService.find = originals.servicesFind;
    VillageProject.find = originals.projectsFind;
    VillageReport.find = originals.reportsFind;
    await stopServer(server);
  }
});

test("village project search filters by village and category", async () => {
  const originalFind = VillageProject.find;
  const originalCount = VillageProject.countDocuments;
  let filter;
  VillageProject.find = (input) => {
    filter = input;
    return queryBuilder([]);
  };
  VillageProject.countDocuments = async () => 0;
  const { server, port } = await startServer();

  try {
    const id = "507f1f77bcf86cd799439011";
    const response = await fetch(`http://127.0.0.1:${port}/api/village-projects?category=Roads&villageId=${id}`);
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.deepEqual(body.data, []);
    assert.equal(filter.status, "Verified");
    assert.equal(filter.category, "Roads");
    assert.equal(filter.villageId, id);
  } finally {
    VillageProject.find = originalFind;
    VillageProject.countDocuments = originalCount;
    await stopServer(server);
  }
});
