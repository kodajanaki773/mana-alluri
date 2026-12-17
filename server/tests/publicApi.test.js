import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { createApp } from "../app.js";
import { Centre, Course } from "../models/index.js";

test("public course endpoint returns only the empty verified-data shape when no records exist", async () => {
  const originalFind = Course.find;
  const originalCount = Course.countDocuments;
  let receivedFilter;
  Course.find = (filter) => {
    receivedFilter = filter;
    return {
      sort() { return this; },
      skip() { return this; },
      limit() { return this; },
      lean: async () => [],
    };
  };
  Course.countDocuments = async () => 0;

  const server = createServer(createApp({
    jwtSecret: "test-secret-that-is-long-enough-to-pass-config",
    tokenTtl: "15m",
    corsOrigin: "http://localhost:5173",
  }));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/courses`);
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.deepEqual(body.data, []);
    assert.equal(body.pagination.total, 0);
    assert.equal(receivedFilter.status, "Verified");
  } finally {
    Course.find = originalFind;
    Course.countDocuments = originalCount;
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
});

test("unavailable course details use the required public message", async () => {
  const originalFindOne = Course.findOne;
  Course.findOne = () => ({ lean: async () => null });
  const server = createServer(createApp({
    jwtSecret: "test-secret-that-is-long-enough-to-pass-config",
    tokenTtl: "15m",
    corsOrigin: "http://localhost:5173",
  }));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/courses/507f1f77bcf86cd799439011`);
    const body = await response.json();
    assert.equal(response.status, 404);
    assert.equal(body.error, "Information currently unavailable. Please visit the official website.");
  } finally {
    Course.findOne = originalFindOne;
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
});

test("public centre responses expose coordinates only after admin verification", async () => {
  const originalFind = Centre.find;
  const originalCount = Centre.countDocuments;
  let receivedFilter;
  Centre.find = (filter) => {
    receivedFilter = filter;
    return {
      sort() { return this; },
      skip() { return this; },
      limit() { return this; },
      lean: async () => [
        {
          _id: "507f1f77bcf86cd799439011",
          name: "Verified centre with verified coordinates",
          district: "District from record",
          status: "Verified",
          coordinates: {
            latitude: 17.7,
            longitude: 82.1,
            status: "Verified",
            verifiedAt: "2026-01-01T00:00:00.000Z",
            verifiedBy: "507f1f77bcf86cd799439012",
          },
        },
        {
          _id: "507f1f77bcf86cd799439013",
          name: "Verified centre without verified coordinates",
          status: "Verified",
          coordinates: {
            latitude: 17.8,
            longitude: 82.2,
            status: "Unverified",
          },
        },
      ],
    };
  };
  Centre.countDocuments = async () => 2;

  const server = createServer(createApp({
    jwtSecret: "test-secret-that-is-long-enough-to-pass-config",
    tokenTtl: "15m",
    corsOrigin: "http://localhost:5173",
  }));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/centres?district=Example&mandal=Paderu`);
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(receivedFilter.district, "Example");
    assert.equal(receivedFilter.mandal, "Paderu");
    assert.equal(body.data[0].coordinates.status, "Verified");
    assert.equal("verifiedBy" in body.data[0].coordinates, false);
    assert.equal("coordinates" in body.data[1], false);
  } finally {
    Centre.find = originalFind;
    Centre.countDocuments = originalCount;
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
});
