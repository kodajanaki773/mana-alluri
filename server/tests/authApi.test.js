import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { createApp } from "../app.js";
import { AdminUser } from "../models/index.js";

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

test("admin login, profile and logout work, and logout revokes the token", async () => {
  const originalFindOne = AdminUser.findOne;
  const originalFindById = AdminUser.findById;
  const user = {
    id: "507f1f77bcf86cd799439011",
    email: "admin@example.org",
    role: "admin",
    active: true,
    tokenVersion: 0,
    failedLoginCount: 0,
    verifyPassword: async (password) => password === "correct-password",
    save: async () => {},
  };
  AdminUser.findOne = () => ({ select: async () => user });
  AdminUser.findById = () => ({ select: async () => user });
  const { server, port } = await startServer();

  try {
    const loginResponse = await fetch(`http://127.0.0.1:${port}/api/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: user.email, password: "correct-password" }),
    });
    const login = await loginResponse.json();
    assert.equal(loginResponse.status, 200);

    const profileResponse = await fetch(`http://127.0.0.1:${port}/api/auth/me`, {
      headers: { authorization: `Bearer ${login.token}` },
    });
    const profile = await profileResponse.json();
    assert.equal(profileResponse.status, 200);
    assert.deepEqual(profile.user, { id: user.id, email: user.email, role: "admin" });

    const logoutResponse = await fetch(`http://127.0.0.1:${port}/api/auth/logout`, {
      method: "POST",
      headers: { authorization: `Bearer ${login.token}` },
    });
    assert.equal(logoutResponse.status, 204);
    assert.equal(user.tokenVersion, 1);

    const revokedProfile = await fetch(`http://127.0.0.1:${port}/api/auth/me`, {
      headers: { authorization: `Bearer ${login.token}` },
    });
    assert.equal(revokedProfile.status, 401);
  } finally {
    AdminUser.findOne = originalFindOne;
    AdminUser.findById = originalFindById;
    await stopServer(server);
  }
});

test("public registration stays disabled", async () => {
  const { server, port } = await startServer();
  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/auth/register`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "public@example.org", password: "long-password-here" }),
    });
    const body = await response.json();
    assert.equal(response.status, 403);
    assert.match(body.error, /registration is disabled/i);
  } finally {
    await stopServer(server);
  }
});
