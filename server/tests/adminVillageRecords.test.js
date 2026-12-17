import test from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import { createServer } from "node:http";
import { createApp } from "../app.js";
import { AdminUser, AuditHistory, Village } from "../models/index.js";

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
