import test from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import { createServer } from "node:http";
import { createApp } from "../app.js";
import { AdminUser, AuditHistory, Scheme, Village, VillageService } from "../models/index.js";

const config = {
  jwtSecret: "test-secret-that-is-long-enough-to-pass-config",
  tokenTtl: "15m",
  corsOrigin: "http://localhost:5173",
};

function token(role) {
  return jwt.sign({ sub: "507f1f77bcf86cd799439011", role }, config.jwtSecret, {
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

test("authorized editors can add village records and edits invalidate prior verification", async () => {
  const originalAuthLookup = AdminUser.findById;
  const originalAuditCreate = AuditHistory.create;
  const originalSave = Village.prototype.save;
  const originalFindById = Village.findById;
  const recordId = "507f1f77bcf86cd799439012";
  AdminUser.findById = () => ({
    select: async () => ({
      id: "507f1f77bcf86cd799439011",
      email: "editor@example.org",
      role: "editor",
      active: true,
    }),
  });
  AuditHistory.create = async () => ({});
  Village.prototype.save = async function saveRecord() { return this; };
  let storedRecord;
  Village.findById = async () => storedRecord;
  const { server, port } = await startServer();

  try {
    const createResponse = await fetch(`http://127.0.0.1:${port}/api/admin/villages`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${token("editor")}`,
      },
      body: JSON.stringify({
        name: "Verified-source sample",
        mandal: "Paderu",
        district: "Alluri Sitharama Raju",
        state: "Andhra Pradesh",
        sourceName: "Local Government Directory",
        sourceLink: "https://lgdirectory.gov.in/",
      }),
    });
    const created = await createResponse.json();
    assert.equal(createResponse.status, 201);
    assert.equal(created.status, "Unverified");
    assert.equal(created.name, "Verified-source sample");

    storedRecord = new Village({
      _id: recordId,
      name: "Previously verified village",
      mandal: "Paderu",
      district: "Alluri Sitharama Raju",
      state: "Andhra Pradesh",
      sourceName: "Local Government Directory",
      sourceLink: "https://lgdirectory.gov.in/",
      status: "Verified",
      verifiedAt: new Date("2026-03-01T10:00:00.000Z"),
    });
    const updateResponse = await fetch(`http://127.0.0.1:${port}/api/admin/villages/${recordId}`, {
      method: "PATCH",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${token("editor")}`,
      },
      body: JSON.stringify({ name: "Updated village name" }),
    });
    const updated = await updateResponse.json();
    assert.equal(updateResponse.status, 200);
    assert.equal(updated.name, "Updated village name");
    assert.equal(updated.status, "Unverified");
    assert.equal(updated.verifiedAt, undefined);
  } finally {
    AdminUser.findById = originalAuthLookup;
    AuditHistory.create = originalAuditCreate;
    Village.prototype.save = originalSave;
    Village.findById = originalFindById;
    await stopServer(server);
  }
});

test("village coordinates require admin verification after the village source is approved", async () => {
  const originalAuthLookup = AdminUser.findById;
  const originalAuditCreate = AuditHistory.create;
  const originalSave = Village.prototype.save;
  const originalFindById = Village.findById;
  const id = "507f1f77bcf86cd799439012";
  let role = "editor";
  AdminUser.findById = () => ({
    select: async () => ({
      id: "507f1f77bcf86cd799439011",
      email: `${role}@example.org`,
      role,
      active: true,
    }),
  });
  AuditHistory.create = async () => ({});
  Village.prototype.save = async function saveRecord() { return this; };
  const record = new Village({
    _id: id,
    name: "Approved village",
    mandal: "Paderu",
    district: "Alluri Sitharama Raju",
    state: "Andhra Pradesh",
    sourceName: "Local Government Directory",
    sourceLink: "https://lgdirectory.gov.in/",
    status: "Verified",
    verifiedAt: new Date("2026-03-01T10:00:00.000Z"),
    coordinates: { latitude: 17.2, longitude: 82.4 },
  });
  Village.findById = async () => record;
  const { server, port } = await startServer();

  try {
    const url = `http://127.0.0.1:${port}/api/admin/villages/${id}/verify-coordinates`;
    const forbidden = await fetch(url, {
      method: "POST",
      headers: { authorization: `Bearer ${token("editor")}` },
    });
    assert.equal(forbidden.status, 403);

    role = "admin";
    const response = await fetch(url, {
      method: "POST",
      headers: { authorization: `Bearer ${token("admin")}` },
    });
    const verified = await response.json();
    assert.equal(response.status, 200);
    assert.equal(verified.coordinates.status, "Verified");
    assert.ok(verified.coordinates.verifiedAt);
  } finally {
    AdminUser.findById = originalAuthLookup;
    AuditHistory.create = originalAuditCreate;
    Village.prototype.save = originalSave;
    Village.findById = originalFindById;
    await stopServer(server);
  }
});

test("village services can only reference an approved village", async () => {
  const originalAuthLookup = AdminUser.findById;
  const originalAuditCreate = AuditHistory.create;
  const originalVillageExists = Village.exists;
  const originalServiceSave = VillageService.prototype.save;
  let villageVerified = false;
  AdminUser.findById = () => ({
    select: async () => ({
      id: "507f1f77bcf86cd799439011",
      email: "editor@example.org",
      role: "editor",
      active: true,
    }),
  });
  AuditHistory.create = async () => ({});
  Village.exists = async (filter) => {
    assert.equal(filter.status, "Verified");
    return villageVerified ? { _id: filter._id } : null;
  };
  VillageService.prototype.save = async function saveRecord() { return this; };
  const { server, port } = await startServer();

  try {
    const url = `http://127.0.0.1:${port}/api/admin/village-services`;
    const input = {
      villageId: "507f1f77bcf86cd799439012",
      category: "Water",
      name: "Village water service",
      details: "Approved source details.",
      sourceName: "Local Government Directory",
      sourceLink: "https://lgdirectory.gov.in/",
    };
    const headers = {
      "content-type": "application/json",
      authorization: `Bearer ${token("editor")}`,
    };

    const unverifiedResponse = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(input),
    });
    assert.equal(unverifiedResponse.status, 400);
    assert.match((await unverifiedResponse.json()).error, /verified village record/i);

    villageVerified = true;
    const verifiedResponse = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(input),
    });
    assert.equal(verifiedResponse.status, 201);
    assert.equal((await verifiedResponse.json()).status, "Unverified");
  } finally {
    AdminUser.findById = originalAuthLookup;
    AuditHistory.create = originalAuditCreate;
    Village.exists = originalVillageExists;
    VillageService.prototype.save = originalServiceSave;
    await stopServer(server);
  }
});

test("authorized editors can create schemes and edits require source re-approval", async () => {
  const originalAuthLookup = AdminUser.findById;
  const originalAuditCreate = AuditHistory.create;
  const originalSave = Scheme.prototype.save;
  const originalFindById = Scheme.findById;
  const id = "507f1f77bcf86cd799439012";
  let storedScheme;
  AdminUser.findById = () => ({
    select: async () => ({
      id: "507f1f77bcf86cd799439011",
      email: "editor@example.org",
      role: "editor",
      active: true,
    }),
  });
  AuditHistory.create = async () => ({});
  Scheme.prototype.save = async function saveRecord() { return this; };
  Scheme.findById = async () => storedScheme;
  const { server, port } = await startServer();

  try {
    const url = `http://127.0.0.1:${port}/api/admin/schemes`;
    const headers = {
      "content-type": "application/json",
      authorization: `Bearer ${token("editor")}`,
    };
    const createResponse = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({
        slug: "example-verified-scheme",
        name: "Example scheme",
        department: "Example department",
        category: "Agriculture",
        scope: "Central",
        description: "An admin-managed public scheme record.",
        beneficiaries: ["Farmers"],
        keywords: ["farmer"],
        eligibility: ["Meets the published rules."],
        benefits: ["Benefits follow the official terms."],
        documents: ["Required identity document."],
        applicationProcess: ["Apply through the official portal."],
        sourceName: "Example government department",
        sourceLink: "https://example.gov/scheme",
        officialLink: "https://example.gov/apply",
      }),
    });
    const created = await createResponse.json();
    assert.equal(createResponse.status, 201);
    assert.equal(created.status, "Unverified");
    assert.equal(created.name, "Example scheme");

    storedScheme = new Scheme({
      _id: id,
      slug: "example-verified-scheme",
      name: "Previously verified scheme",
      department: "Example department",
      category: "Agriculture",
      scope: "Central",
      description: "Existing verified record.",
      beneficiaries: ["Farmers"],
      eligibility: ["Meets the published rules."],
      benefits: ["Benefits follow the official terms."],
      documents: ["Required identity document."],
      applicationProcess: ["Apply through the official portal."],
      sourceName: "Example government department",
      sourceLink: "https://example.gov/scheme",
      officialLink: "https://example.gov/apply",
      status: "Verified",
      verifiedAt: new Date("2026-03-01T10:00:00.000Z"),
    });
    const updateResponse = await fetch(`${url}/${id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ name: "Updated scheme name" }),
    });
    const updated = await updateResponse.json();
    assert.equal(updateResponse.status, 200);
    assert.equal(updated.name, "Updated scheme name");
    assert.equal(updated.status, "Unverified");
    assert.equal(updated.verifiedAt, undefined);
  } finally {
    AdminUser.findById = originalAuthLookup;
    AuditHistory.create = originalAuditCreate;
    Scheme.prototype.save = originalSave;
    Scheme.findById = originalFindById;
    await stopServer(server);
  }
});

test("user account listing and permission updates are restricted to administrators", async () => {
  const originalFindById = AdminUser.findById;
  const originalFind = AdminUser.find;
  const originalCountDocuments = AdminUser.countDocuments;
  const originalAuditCreate = AuditHistory.create;
  const adminId = "507f1f77bcf86cd799439011";
  const editorId = "507f1f77bcf86cd799439012";
  let authRole = "admin";
  const adminRecord = {
    _id: adminId,
    id: adminId,
    email: "admin@example.org",
    role: "admin",
    active: true,
    tokenVersion: 0,
    createdAt: new Date("2026-03-01T10:00:00.000Z"),
    save: async () => adminRecord,
  };
  const editorRecord = {
    _id: editorId,
    id: editorId,
    email: "editor@example.org",
    role: "editor",
    active: true,
    tokenVersion: 0,
    createdAt: new Date("2026-03-02T10:00:00.000Z"),
    save: async () => editorRecord,
  };
  AdminUser.findById = (id) => ({
    select: async () => id === editorId ? editorRecord : id === adminId ? { ...adminRecord, role: authRole } : null,
  });
  AdminUser.find = () => ({
    select() { return this; },
    sort() { return this; },
    lean: async () => [
      { _id: adminId, email: adminRecord.email, role: "admin", active: true, createdAt: adminRecord.createdAt },
      { _id: editorId, email: editorRecord.email, role: "editor", active: true, createdAt: editorRecord.createdAt },
    ],
  });
  AdminUser.countDocuments = async () => 1;
  let auditEntry;
  AuditHistory.create = async (entry) => { auditEntry = entry; return {}; };
  const { server, port } = await startServer();

  try {
    const url = `http://127.0.0.1:${port}/api/admin/accounts`;
    const editorHeaders = { authorization: `Bearer ${token("editor")}` };
    authRole = "editor";
    const deniedResponse = await fetch(url, { headers: editorHeaders });
    assert.equal(deniedResponse.status, 403);

    authRole = "admin";
    const headers = { ...editorHeaders, "content-type": "application/json" };
    const listResponse = await fetch(url, { headers });
    const list = await listResponse.json();
    assert.equal(listResponse.status, 200);
    assert.equal(list.data.length, 2);
    assert.equal(list.data[1].email, "editor@example.org");
    assert.equal("passwordHash" in list.data[1], false);

    const updateResponse = await fetch(`${url}/${editorId}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ role: "reviewer", active: true }),
    });
    const updated = await updateResponse.json();
    assert.equal(updateResponse.status, 200);
    assert.equal(updated.role, "reviewer");
    assert.equal(editorRecord.tokenVersion, 1);
    assert.equal(auditEntry.action, "update_account");

    const selfUpdateResponse = await fetch(`${url}/${adminId}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ role: "editor", active: true }),
    });
    assert.equal(selfUpdateResponse.status, 400);
  } finally {
    AdminUser.findById = originalFindById;
    AdminUser.find = originalFind;
    AdminUser.countDocuments = originalCountDocuments;
    AuditHistory.create = originalAuditCreate;
    await stopServer(server);
  }
});
