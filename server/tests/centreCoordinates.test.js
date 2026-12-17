import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import jwt from "jsonwebtoken";
import { createApp } from "../app.js";
import { AdminUser, AuditHistory, Centre } from "../models/index.js";

test("only admins can verify centre coordinates and verification is audited", async () => {
  const secret = "test-secret-that-is-long-enough-to-pass-config";
  const originals = {
    findAdmin: AdminUser.findById,
    findCentre: Centre.findById,
    createAudit: AuditHistory.create,
  };
  const auditEntries = [];
  const record = {
    id: "507f1f77bcf86cd799439011",
    name: "Centre coordinate test record",
    status: "Verified",
    coordinates: { latitude: 17.7, longitude: 82.1, status: "Unverified" },
    toObject() {
      return {
        id: this.id,
        name: this.name,
        status: this.status,
        coordinates: { ...this.coordinates },
      };
    },
    async validate() {},
    async save() {},
  };

  AdminUser.findById = (id) => ({
    select: async () => ({
      id,
      email: `${id}@example.invalid`,
      role: id === "admin-id" ? "admin" : "reviewer",
      active: true,
    }),
  });
  Centre.findById = async () => record;
  AuditHistory.create = async (entry) => auditEntries.push(entry);

  const server = createServer(createApp({
    jwtSecret: secret,
    tokenTtl: "15m",
    corsOrigin: "http://localhost:5173",
  }));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();

  try {
    const reviewerToken = jwt.sign({ sub: "reviewer-id" }, secret, {
      issuer: "mana-alluri-skills-api",
      audience: "mana-alluri-admin",
      expiresIn: "15m",
    });
    const reviewerResponse = await fetch(`http://127.0.0.1:${port}/api/admin/centres/${record.id}/verify-coordinates`, {
      method: "POST",
      headers: { Authorization: `Bearer ${reviewerToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    assert.equal(reviewerResponse.status, 403);
    assert.equal(record.coordinates.status, "Unverified");

    const adminToken = jwt.sign({ sub: "admin-id" }, secret, {
      issuer: "mana-alluri-skills-api",
      audience: "mana-alluri-admin",
      expiresIn: "15m",
    });
    const adminResponse = await fetch(`http://127.0.0.1:${port}/api/admin/centres/${record.id}/verify-coordinates`, {
      method: "POST",
      headers: { Authorization: `Bearer ${adminToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ reason: "Coordinate source checked by an administrator." }),
    });
    assert.equal(adminResponse.status, 200);
    assert.equal(record.coordinates.status, "Verified");
    assert.equal(record.coordinates.verifiedBy, "admin-id");
    assert.equal(auditEntries.length, 1);
    assert.equal(auditEntries[0].action, "verify_coordinates");
  } finally {
    AdminUser.findById = originals.findAdmin;
    Centre.findById = originals.findCentre;
    AuditHistory.create = originals.createAudit;
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
});
