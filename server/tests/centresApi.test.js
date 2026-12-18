import test from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import { createServer } from "node:http";
import { createApp } from "../app.js";
import { AdminUser, AuditHistory, Centre } from "../models/index.js";

const config = {
  jwtSecret: "test-secret-that-is-long-enough-to-pass-config",
  tokenTtl: "15m",
  corsOrigin: "http://localhost:5173",
};

function adminToken(role = "editor") {
  return jwt.sign({ sub: "507f1f77bcf86cd799439011" }, config.jwtSecret, {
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

function verifiedCentre(id, overrides = {}) {
  return {
    _id: id,
    name: "Rural Service Centre",
    category: "CSC",
    status: "Verified",
    sourceName: "District administration",
    sourceLink: "https://example.gov.in/centres",
    verifiedAt: new Date("2026-03-01T10:00:00.000Z"),
    lastUpdated: new Date("2026-03-01T10:00:00.000Z"),
    active: true,
    village: "Rasapudipalem",
    mandal: "Paderu",
    district: "Alluri Sitharama Raju",
    pinCode: "531024",
    address: "Main road",
    services: ["Certificates", "Applications"],
    ...overrides,
  };
}

test("public centre API applies combined search and filters and returns database-backed facets", async () => {
  const originalFind = Centre.find;
  const originalCount = Centre.countDocuments;
  const originalDistinct = Centre.distinct;
  const listId = "507f1f77bcf86cd799439012";
  const record = verifiedCentre(listId);
  let listFilter;
  let facetFilter;

  Centre.find = (filter) => {
    listFilter = filter;
    return {
      sort() { return this; },
      skip() { return this; },
      limit() { return this; },
      lean: async () => [record],
    };
  };
  Centre.countDocuments = async () => 1;
  Centre.distinct = async (field, filter) => {
    facetFilter = filter;
    return ({
      category: ["CSC"],
      mandal: ["Paderu"],
      village: ["Rasapudipalem"],
    })[field];
  };
  const { server, port } = await startServer();

  try {
    const response = await fetch(
      `http://127.0.0.1:${port}/api/centres?search=Rasapudipalem&category=CSC&mandal=Paderu&village=Rasapudipalem&page=1&limit=20`,
    );
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(listFilter.status, "Verified");
    assert.deepEqual(listFilter.category, "CSC");
    assert.deepEqual(listFilter.mandal, "Paderu");
    assert.deepEqual(listFilter.village, "Rasapudipalem");
    assert.deepEqual(listFilter.active, { $ne: false });
    const searchFields = listFilter.$and
      .find((condition) => condition.$or?.some((item) => Object.keys(item).includes("village")))
      .$or.map((item) => Object.keys(item)[0]);
    assert.ok(searchFields.includes("village"));
    assert.ok(searchFields.includes("pinCode"));
    assert.ok(searchFields.includes("services"));
    assert.equal(body.data[0].pinCode, "531024");
    assert.equal(body.data[0].active, undefined);
    assert.equal(body.pagination.total, 1);

    const facetsResponse = await fetch(`http://127.0.0.1:${port}/api/centres/facets?mandal=Paderu`);
    const facets = await facetsResponse.json();
    assert.equal(facetsResponse.status, 200);
    assert.deepEqual(facets, {
      categories: ["CSC"],
      mandals: ["Paderu"],
      villages: ["Rasapudipalem"],
    });
    assert.equal(facetFilter.mandal, "Paderu");
    assert.equal(facetFilter.active.$ne, false);
  } finally {
    Centre.find = originalFind;
    Centre.countDocuments = originalCount;
    Centre.distinct = originalDistinct;
    await stopServer(server);
  }
});

test("nearby centres are distance-sorted and reject invalid coordinates", async () => {
  const originalFind = Centre.find;
  let receivedFilter;
  Centre.find = (filter) => {
    receivedFilter = filter;
    return {
      lean: async () => [
        verifiedCentre("507f1f77bcf86cd799439014", {
          name: "Farther Centre",
          coordinates: {
            latitude: 17.8,
            longitude: 82.1,
            status: "Verified",
            verifiedAt: new Date("2026-03-01T10:00:00.000Z"),
          },
        }),
        verifiedCentre("507f1f77bcf86cd799439015", {
          name: "Nearest Centre",
          coordinates: {
            latitude: 17.7,
            longitude: 82.1,
            status: "Verified",
            verifiedAt: new Date("2026-03-01T10:00:00.000Z"),
          },
        }),
      ],
    };
  };
  const { server, port } = await startServer();

  try {
    const invalid = await fetch(`http://127.0.0.1:${port}/api/centres/nearby?latitude=91&longitude=82`);
    assert.equal(invalid.status, 400);
    const empty = await fetch(`http://127.0.0.1:${port}/api/centres/nearby?latitude=&longitude=82`);
    assert.equal(empty.status, 400);

    const response = await fetch(`http://127.0.0.1:${port}/api/centres/nearby?latitude=17.7&longitude=82.1`);
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(receivedFilter.active.$ne, false);
    assert.equal(receivedFilter["coordinates.status"], "Verified");
    assert.equal(body.data[0].name, "Nearest Centre");
    assert.equal(body.data[0].distanceKm, 0);
    assert.ok(body.data[1].distanceKm > 0);
  } finally {
    Centre.find = originalFind;
    await stopServer(server);
  }
});

test("centre detail API returns only verified active centre records", async () => {
  const originalFindOne = Centre.findOne;
  const id = "507f1f77bcf86cd799439017";
  const record = verifiedCentre(id);
  let receivedFilter;
  let available = true;
  Centre.findOne = (filter) => {
    receivedFilter = filter;
    return { lean: async () => available ? record : null };
  };
  const { server, port } = await startServer();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/centres/${id}`);
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(receivedFilter.status, "Verified");
    assert.deepEqual(receivedFilter.active, { $ne: false });
    assert.equal(body.name, "Rural Service Centre");
    assert.equal(body.village, "Rasapudipalem");

    available = false;
    const hiddenResponse = await fetch(`http://127.0.0.1:${port}/api/centres/${id}`);
    assert.equal(hiddenResponse.status, 404);
  } finally {
    Centre.findOne = originalFindOne;
    await stopServer(server);
  }
});

test("authorized centre edits invalidate verification and inactive centres stay unpublished", async () => {
  const originals = {
    findAdmin: AdminUser.findById,
    createAudit: AuditHistory.create,
    save: Centre.prototype.save,
    findById: Centre.findById,
    find: Centre.find,
    count: Centre.countDocuments,
  };
  let storedRecord;
  let listFilter;
  AdminUser.findById = () => ({
    select: async () => ({
      id: "507f1f77bcf86cd799439011",
      email: "editor@example.org",
      role: "editor",
      active: true,
    }),
  });
  AuditHistory.create = async () => ({});
  Centre.prototype.save = async function saveRecord() { return this; };
  Centre.findById = async () => storedRecord;
  Centre.find = (filter) => {
    listFilter = filter;
    return {
      sort() { return this; },
      skip() { return this; },
      limit() { return this; },
      lean: async () => [],
    };
  };
  Centre.countDocuments = async () => 0;
  const { server, port } = await startServer();
  let eventReader;

  try {
    const eventResponse = await fetch(`http://127.0.0.1:${port}/api/events`);
    assert.equal(eventResponse.status, 200);
    eventReader = eventResponse.body.getReader();
    const decoder = new TextDecoder();
    const connectedEvent = await eventReader.read();
    assert.match(decoder.decode(connectedEvent.value), /event: connected/);

    const createResponse = await fetch(`http://127.0.0.1:${port}/api/admin/centres`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${adminToken()}`,
      },
      body: JSON.stringify({
        name: "New service centre",
        category: "MeeSeva",
        district: "Alluri Sitharama Raju",
        mandal: "Paderu",
        village: "Rasapudipalem",
        pinCode: "531024",
        address: "Main road",
        services: ["Certificates", "Applications"],
        sourceName: "District administration",
        sourceLink: "https://example.gov.in/centres",
      }),
    });
    const created = await createResponse.json();
    assert.equal(createResponse.status, 201);
    assert.equal(created.status, "Unverified");
    assert.equal(created.category, "MeeSeva");
    assert.equal(created.active, true);
    const changedEvent = await eventReader.read();
    assert.match(decoder.decode(changedEvent.value), /event: data-changed/);

    storedRecord = new Centre({
      ...verifiedCentre("507f1f77bcf86cd799439016", {
        coordinates: {
          latitude: 17.7,
          longitude: 82.1,
          status: "Verified",
          verifiedAt: new Date("2026-03-01T10:00:00.000Z"),
        },
      }),
    });
    const editResponse = await fetch(`http://127.0.0.1:${port}/api/admin/centres/${storedRecord.id}`, {
      method: "PATCH",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${adminToken()}`,
      },
      body: JSON.stringify({ address: "Updated main road" }),
    });
    const edited = await editResponse.json();
    assert.equal(editResponse.status, 200);
    assert.equal(edited.status, "Unverified");
    assert.equal(edited.coordinates.status, "Unverified");
    assert.equal(edited.address, "Updated main road");

    storedRecord.status = "Verified";
    storedRecord.verifiedAt = new Date("2026-03-01T10:00:00.000Z");
    storedRecord.coordinates.status = "Verified";
    storedRecord.coordinates.verifiedAt = new Date("2026-03-01T10:00:00.000Z");
    const deactivateResponse = await fetch(`http://127.0.0.1:${port}/api/admin/centres/${storedRecord.id}`, {
      method: "PATCH",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${adminToken()}`,
      },
      body: JSON.stringify({ active: false }),
    });
    const deactivated = await deactivateResponse.json();
    assert.equal(deactivateResponse.status, 200);
    assert.equal(deactivated.status, "Verified");
    assert.equal(deactivated.active, false);

    await fetch(`http://127.0.0.1:${port}/api/centres`);
    assert.deepEqual(listFilter.active, { $ne: false });

    let deleted = false;
    storedRecord.deleteOne = async () => { deleted = true; };
    const deleteResponse = await fetch(`http://127.0.0.1:${port}/api/admin/centres/${storedRecord.id}`, {
      method: "DELETE",
      headers: { authorization: `Bearer ${adminToken()}` },
    });
    assert.equal(deleteResponse.status, 204);
    assert.equal(deleted, true);
  } finally {
    if (eventReader) await eventReader.cancel();
    AdminUser.findById = originals.findAdmin;
    AuditHistory.create = originals.createAudit;
    Centre.prototype.save = originals.save;
    Centre.findById = originals.findById;
    Centre.find = originals.find;
    Centre.countDocuments = originals.count;
    await stopServer(server);
  }
});
