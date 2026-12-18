import test from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import { createServer } from "node:http";
import { createApp } from "../app.js";
import { AdminUser, Grievance } from "../models/index.js";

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

function createAdminToken(role = "admin") {
  return jwt.sign({ sub: "507f1f77bcf86cd799439011", role }, config.jwtSecret, {
    expiresIn: "15m",
    issuer: "mana-alluri-skills-api",
    audience: "mana-alluri-admin",
  });
}

async function stopServer(server) {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
}

test("complaints are stored with unique references and public tracking never reveals private details", async () => {
  const originalCreate = Grievance.create;
  const originalFindOne = Grievance.findOne;
  let stored;
  const createdAt = new Date("2026-03-01T10:00:00.000Z");
  Grievance.create = async (input) => {
    stored = input;
    return { ...input, createdAt };
  };
  Grievance.findOne = (filter) => ({
    lean: async () => ({
      ...stored,
      ...filter,
      createdAt,
      statusHistory: stored.statusHistory.map((item) => ({ ...item, createdAt })),
    }),
  });
  const { server, port } = await startServer();
  let eventReader;

  try {
    const eventResponse = await fetch(`http://127.0.0.1:${port}/api/events`);
    eventReader = eventResponse.body.getReader();
    assert.equal(eventResponse.status, 200);
    assert.match(eventResponse.headers.get("content-type"), /text\/event-stream/);
    const connectedEvent = await eventReader.read();
    assert.match(new TextDecoder().decode(connectedEvent.value), /event: connected/);

    const submission = await fetch(`http://127.0.0.1:${port}/api/grievances`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        reporterName: "Test Reporter",
        category: "Ration/Pension",
        district: "Alluri Sitharama Raju",
        mandal: "Paderu",
        gramPanchayat: "Example GP",
        village: "Example village",
        description: "Water supply interruption",
        contact: "+91 9876543210",
      }),
    });
    const receipt = await submission.json();
    assert.equal(submission.status, 201);
    assert.match(receipt.reference, /^MA-\d{6}-[A-F0-9]{24}$/);
    assert.match(receipt.message, /not been submitted to government authorities/i);
    assert.equal(stored.reporterName, "Test Reporter");
    assert.equal(stored.category, "Ration/Pension");
    assert.equal(stored.district, "Alluri Sitharama Raju");
    assert.equal(stored.gramPanchayat, "Example GP");
    assert.equal(stored.contact, "+91 9876543210");
    assert.equal(stored.status, "Submitted");
    assert.equal(stored.statusHistory.length, 1);
    const changeEvent = await eventReader.read();
    assert.match(new TextDecoder().decode(changeEvent.value), /event: data-changed/);

    const tracking = await fetch(`http://127.0.0.1:${port}/api/grievances/${receipt.reference.toLowerCase()}`);
    const tracked = await tracking.json();
    assert.equal(tracking.status, 200);
    assert.equal(tracked.reference, receipt.reference);
    assert.equal(tracked.status, "Submitted");
    assert.equal(tracked.title, "Water supply interruption");
    assert.equal(tracked.district, "Alluri Sitharama Raju");
    assert.equal(tracked.gramPanchayat, "Example GP");
    assert.equal("contact" in tracked, false);
    assert.equal("reporterName" in tracked, false);
    assert.equal(tracked.statusHistory.length, 1);

    const historyResponse = await fetch(`http://127.0.0.1:${port}/api/grievances/${receipt.reference}/history`);
    const history = await historyResponse.json();
    assert.equal(historyResponse.status, 200);
    assert.equal(history.reference, receipt.reference);
    assert.equal(history.statusHistory.length, 1);
  } finally {
    Grievance.create = originalCreate;
    Grievance.findOne = originalFindOne;
    await eventReader?.cancel();
    await stopServer(server);
  }
});

test("complaints accept bounded image evidence only when stored with the complaint", async () => {
  const originalCreate = Grievance.create;
  let stored;
  Grievance.create = async (input) => {
    stored = input;
    return { ...input, createdAt: new Date("2026-03-01T10:00:00.000Z") };
  };
  const { server, port } = await startServer();

  try {
    const form = new FormData();
    form.set("category", "Drainage");
    form.set("title", "Blocked drain");
    form.set("mandal", "Paderu");
    form.set("village", "Example village");
    form.set("description", "Drainage is blocked near the public road.");
    form.append("images", new Blob([Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10])], { type: "image/png" }), "evidence.png");

    const response = await fetch(`http://127.0.0.1:${port}/api/grievances`, { method: "POST", body: form });
    const receipt = await response.json();
    assert.equal(response.status, 201);
    assert.equal(receipt.reference, stored.reference);
    assert.equal(stored.category, "Drainage");
    assert.equal(stored.title, "Blocked drain");
    assert.equal(stored.attachments.length, 1);
    assert.equal(stored.attachments[0].contentType, "image/png");
    assert.equal(stored.attachments[0].data.length, 8);

    const invalidForm = new FormData();
    invalidForm.set("category", "Drainage");
    invalidForm.set("title", "Invalid evidence");
    invalidForm.set("mandal", "Paderu");
    invalidForm.set("village", "Example village");
    invalidForm.set("description", "Invalid image signature.");
    invalidForm.append("images", new Blob(["not a png"], { type: "image/png" }), "fake.png");
    const invalidResponse = await fetch(`http://127.0.0.1:${port}/api/grievances`, { method: "POST", body: invalidForm });
    assert.equal(invalidResponse.status, 400);
  } finally {
    Grievance.create = originalCreate;
    await stopServer(server);
  }
});

test("supporting images are downloadable only by an authorized reviewer", async () => {
  const originalAdminFindById = AdminUser.findById;
  const originalGrievanceFindById = Grievance.findById;
  const imageBytes = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const grievance = new Grievance({
    reference: "MA-260301-0123456789ABCDEF01234567",
    category: "Water",
    title: "Water issue",
    mandal: "Paderu",
    village: "Example village",
    description: "Supporting image test",
    attachments: [{
      fileName: "evidence.png",
      contentType: "image/png",
      size: imageBytes.length,
      data: imageBytes,
    }],
  });
  const attachmentId = grievance.attachments[0]._id.toString();
  AdminUser.findById = () => ({
    select: async () => ({
      id: "507f1f77bcf86cd799439011",
      email: "reviewer@example.org",
      role: "reviewer",
      active: true,
    }),
  });
  Grievance.findById = () => ({ select: async () => grievance });
  const { server, port } = await startServer();

  try {
    const url = `http://127.0.0.1:${port}/api/admin/grievances/${grievance.id}/attachments/${attachmentId}`;
    const unauthorized = await fetch(url);
    assert.equal(unauthorized.status, 401);

    const response = await fetch(url, {
      headers: { authorization: `Bearer ${createAdminToken("reviewer")}` },
    });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("content-type"), "image/png");
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), imageBytes);
  } finally {
    AdminUser.findById = originalAdminFindById;
    Grievance.findById = originalGrievanceFindById;
    await stopServer(server);
  }
});

test("invalid complaint submissions are rejected without creating a record", async () => {
  const originalCreate = Grievance.create;
  let createCalled = false;
  Grievance.create = async () => { createCalled = true; };
  const { server, port } = await startServer();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/grievances`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        category: "Unknown",
        mandal: "Paderu",
        village: "Example village",
        description: "Invalid category",
      }),
    });
    assert.equal(response.status, 400);
    assert.equal(createCalled, false);
  } finally {
    Grievance.create = originalCreate;
    await stopServer(server);
  }
});

test("complaint status updates require an authorized reviewer and are appended to history", async () => {
  const originalAdminFindById = AdminUser.findById;
  const originalGrievanceFindById = Grievance.findById;
  let record;
  AdminUser.findById = () => ({
    select: async () => ({
      id: "507f1f77bcf86cd799439011",
      email: "reviewer@example.org",
      role: "reviewer",
      active: true,
    }),
  });
  record = {
    _id: { toString: () => "507f1f77bcf86cd799439012" },
    reference: "MA-260301-0123456789ABCDEF01234567",
    category: "Water",
    mandal: "Paderu",
    village: "Example village",
    description: "Water supply interruption",
    contact: "+91 9876543210",
    status: "Submitted",
    createdAt: new Date("2026-03-01T10:00:00.000Z"),
    statusHistory: [],
    save: async () => {},
    toObject() { return { ...this }; },
  };
  Grievance.findById = () => ({ select: async () => record });
  const { server, port } = await startServer();

  try {
    const unauthorized = await fetch(`http://127.0.0.1:${port}/api/admin/grievances/${record._id}/`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status: "Resolved" }),
    });
    assert.equal(unauthorized.status, 401);

    const response = await fetch(`http://127.0.0.1:${port}/api/admin/grievances/${record._id}`, {
      method: "PATCH",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${createAdminToken("reviewer")}`,
      },
      body: JSON.stringify({ status: "In Progress", message: "Crew assigned." }),
    });
    const updated = await response.json();
    assert.equal(response.status, 200);
    assert.equal(updated.status, "In Progress");
    assert.equal(updated.statusHistory.length, 1);
    assert.equal(updated.statusHistory[0].message, "Crew assigned.");
    assert.equal(updated.statusHistory[0].updatedByEmail, "reviewer@example.org");

    const noteResponse = await fetch(`http://127.0.0.1:${port}/api/admin/grievances/${record._id}`, {
      method: "PATCH",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${createAdminToken("reviewer")}`,
      },
      body: JSON.stringify({ status: "In Progress", message: "Inspection scheduled." }),
    });
    const noted = await noteResponse.json();
    assert.equal(noteResponse.status, 200);
    assert.equal(noted.statusHistory.length, 2);
    assert.equal(noted.statusHistory[1].message, "Inspection scheduled.");

    const assignedResponse = await fetch(`http://127.0.0.1:${port}/api/admin/grievances/${record._id}`, {
      method: "PATCH",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${createAdminToken("reviewer")}`,
      },
      body: JSON.stringify({
        status: "Assigned",
        department: "Water Department",
        assignedOfficer: "Assigned officer",
      }),
    });
    const assigned = await assignedResponse.json();
    assert.equal(assignedResponse.status, 200);
    assert.equal(assigned.status, "Assigned");
    assert.equal(assigned.department, "Water Department");
    assert.equal(assigned.assignedOfficer, "Assigned officer");
    assert.equal(assigned.statusHistory.length, 3);
  } finally {
    AdminUser.findById = originalAdminFindById;
    Grievance.findById = originalGrievanceFindById;
    await stopServer(server);
  }
});

test("complaint administration requires an authorized role and returns contact details only there", async () => {
  const originalAdminFindById = AdminUser.findById;
  const originalFind = Grievance.find;
  const originalCount = Grievance.countDocuments;
  let receivedFilter;
  let storedRole = "admin";
  AdminUser.findById = () => ({
    select: async () => ({
      id: "507f1f77bcf86cd799439011",
      email: "admin@example.org",
      role: storedRole,
      active: true,
    }),
  });
  Grievance.find = (filter) => {
    receivedFilter = filter;
    return {
      select() { return this; },
      sort() { return this; },
      skip() { return this; },
      limit() { return this; },
      lean: async () => [{
        _id: "507f1f77bcf86cd799439012",
        reference: "MA-260301-0123456789ABCDEF01234567",
        category: "Water",
        mandal: "Paderu",
        village: "Example village",
        description: "Water supply interruption",
        contact: "+91 9876543210",
        status: "Under Review",
        createdAt: new Date("2026-03-01T10:00:00.000Z"),
        statusHistory: [],
      }],
    };
  };
  Grievance.countDocuments = async () => 1;
  const { server, port } = await startServer();

  try {
    storedRole = "editor";
    const forbidden = await fetch(`http://127.0.0.1:${port}/api/admin/grievances`, {
      headers: { authorization: `Bearer ${createAdminToken("editor")}` },
    });
    assert.equal(forbidden.status, 403);

    storedRole = "admin";
    const response = await fetch(`http://127.0.0.1:${port}/api/admin/grievances?status=Under%20Review&search=water`, {
      headers: { authorization: `Bearer ${createAdminToken("admin")}` },
    });
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(receivedFilter.status, "Under Review");
    assert.ok(Array.isArray(receivedFilter.$or));
    assert.equal(body.data[0].contact, "+91 9876543210");
    assert.equal(body.pagination.total, 1);
  } finally {
    AdminUser.findById = originalAdminFindById;
    Grievance.find = originalFind;
    Grievance.countDocuments = originalCount;
    await stopServer(server);
  }
});
