import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { createServer } from "node:http";
import { createApp } from "../app.js";
import { GramPanchayat, Mandal, Village } from "../models/index.js";

const config = {
  jwtSecret: "test-secret-that-is-long-enough-to-pass-config",
  tokenTtl: "15m",
  corsOrigin: "http://localhost:5173",
};

const expectedMandals = [
  ["ananthagiri", "Ananthagiri", "అనంతగిరి"],
  ["araku-valley", "Araku Valley", "అరకులోయ"],
  ["chinthapalli", "Chinthapalli", "చింతపల్లి"],
  ["dumbriguda", "Dumbriguda", "డుంబ్రిగూడ"],
  ["g-madugula", "G. Madugula", "జి. మాడుగుల"],
  ["gudem-kotha-veedhi", "Gudem Kotha Veedhi", "గూడెం కొత్తవీధి"],
  ["hukumpeta", "Hukumpeta", "హుకుంపేట"],
  ["koyyuru", "Koyyuru", "కొయ్యూరు"],
  ["munchingiputtu", "Munchingiputtu", "ముంచంగిపుట్టు"],
  ["paderu", "Paderu", "పాడేరు"],
  ["pedabayalu", "Pedabayalu", "పెదబయలు"],
];

test("the project Gram Panchayat list contains 244 names across the 11 canonical mandals", async () => {
  const filePath = fileURLToPath(new URL("../../src/data/alluriGramPanchayats.json", import.meta.url));
  const directory = JSON.parse(await readFile(filePath, "utf8"));
  const expectedCounts = [24, 14, 17, 18, 17, 16, 33, 33, 23, 26, 23];
  assert.deepEqual(Object.keys(directory), expectedMandals.map(([key]) => key));
  assert.deepEqual(Object.values(directory).map((names) => names.length), expectedCounts);
  assert.equal(Object.values(directory).flat().length, 244);
});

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

test("mandal API returns exactly the ordered bilingual MongoDB directory", async () => {
  const originalFind = Mandal.find;
  const records = expectedMandals.map(([key, name, teluguName], index) => ({
    _id: String(index + 1).padStart(24, "0"),
    key,
    name,
    teluguName,
    order: index + 1,
    sourceName: "Project-provided district mandal list",
    updatedAt: new Date("2026-12-18T00:00:00.000Z"),
  }));
  let receivedFilter;
  Mandal.find = (filter) => {
    receivedFilter = filter;
    return queryBuilder(records);
  };
  const { server, port } = await startServer();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/mandals`);
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.deepEqual(body.data.map((record) => [record.key, record.name, record.teluguName]), expectedMandals);
    assert.equal(body.data.length, 11);
    assert.equal(receivedFilter.district, "Alluri Sitharama Raju");
    assert.equal(receivedFilter.state, "Andhra Pradesh");
  } finally {
    Mandal.find = originalFind;
    await stopServer(server);
  }
});

test("mandal search queries English and Telugu names in the backend", async () => {
  const originalFind = Mandal.find;
  let receivedFilter;
  Mandal.find = (filter) => {
    receivedFilter = filter;
    return queryBuilder([]);
  };
  const { server, port } = await startServer();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/mandals?search=${encodeURIComponent("పాడేరు")}`);
    assert.equal(response.status, 200);
    assert.ok(receivedFilter.$or.some((condition) => condition.teluguName?.$regex === "పాడేరు"));
  } finally {
    Mandal.find = originalFind;
    await stopServer(server);
  }
});

test("the mandal Gram Panchayat API returns only that mandal's labeled records", async () => {
  const originals = { findOne: Mandal.findOne, find: GramPanchayat.find };
  let receivedFilter;
  const mandal = { key: "koyyuru", name: "Koyyuru" };
  Mandal.findOne = () => ({ lean: async () => mandal });
  GramPanchayat.find = (filter) => {
    receivedFilter = filter;
    return queryBuilder([{
      _id: "507f1f77bcf86cd799439011",
      key: "addakula",
      name: "Addakula",
      mandalKey: "koyyuru",
      mandal: "Koyyuru",
      district: "Alluri Sitharama Raju",
      state: "Andhra Pradesh",
      status: "Unverified",
      sourceName: "User-supplied Gram Panchayat list; not independently verified",
      updatedAt: new Date("2026-12-18T00:00:00.000Z"),
    }]);
  };
  const { server, port } = await startServer();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/mandals/koyyuru/gram-panchayats`);
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.deepEqual(receivedFilter, {
      mandalKey: "koyyuru",
      district: "Alluri Sitharama Raju",
      state: "Andhra Pradesh",
      status: { $in: ["Verified", "Unverified"] },
    });
    assert.equal(body.data.length, 1);
    assert.equal(body.data[0].name, "Addakula");
    assert.equal(body.data[0].mandal, "Koyyuru");
    assert.equal(body.data[0].status, "Unverified");
  } finally {
    Mandal.findOne = originals.findOne;
    GramPanchayat.find = originals.find;
    await stopServer(server);
  }
});

test("Gram Panchayat search escapes punctuation and returns its canonical mandal", async () => {
  const originals = { find: GramPanchayat.find, countDocuments: GramPanchayat.countDocuments, findMandals: Mandal.find };
  let receivedFilter;
  GramPanchayat.find = (filter) => {
    receivedFilter = filter;
    return queryBuilder([{
      _id: "507f1f77bcf86cd799439011",
      key: "m-makavaram",
      name: "M.Makavaram",
      mandalKey: "koyyuru",
      mandal: "Koyyuru",
      district: "Alluri Sitharama Raju",
      state: "Andhra Pradesh",
      status: "Unverified",
      sourceName: "User-supplied Gram Panchayat list; not independently verified",
      updatedAt: new Date("2026-12-18T00:00:00.000Z"),
    }]);
  };
  GramPanchayat.countDocuments = async () => 1;
  Mandal.find = () => queryBuilder([{ key: "koyyuru", name: "Koyyuru" }]);
  const { server, port } = await startServer();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/mandals/search/gram-panchayats?search=M.Makavaram`);
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(receivedFilter.name.$regex, "M\\.Makavaram");
    assert.deepEqual(receivedFilter.status, { $in: ["Verified", "Unverified"] });
    assert.equal(body.data[0].name, "M.Makavaram");
    assert.equal(body.data[0].mandal, "Koyyuru");
    assert.equal(body.data[0].status, "Unverified");
  } finally {
    GramPanchayat.find = originals.find;
    GramPanchayat.countDocuments = originals.countDocuments;
    Mandal.find = originals.findMandals;
    await stopServer(server);
  }
});

test("each canonical mandal loads only its verified village records", async () => {
  const originals = { findOne: Mandal.findOne, find: Village.find, countDocuments: Village.countDocuments };
  const filters = [];
  Mandal.findOne = (filter) => {
    const record = expectedMandals.find(([key]) => key === filter.key);
    return { lean: async () => record ? { key: record[0], name: record[1] } : null };
  };
  Village.find = (filter) => {
    filters.push(filter);
    const mandalName = expectedMandals.find(([key]) =>
      (filter.mandal.$in ?? []).some((alias) => alias.toLocaleLowerCase() === key.replaceAll("-", " ")),
    )?.[1] ?? (filter.mandal.$in ?? []).find((alias) =>
      expectedMandals.some(([, name]) => name.toLocaleLowerCase() === alias.toLocaleLowerCase()),
    );
    return queryBuilder(mandalName ? [{
      _id: "507f1f77bcf86cd799439011",
      id: "507f1f77bcf86cd799439011",
      name: `${mandalName} verified village`,
      mandal: (filter.mandal.$in ?? []).find((alias) =>
        alias.toLocaleLowerCase() === mandalName.toLocaleLowerCase(),
      ) ?? mandalName,
      district: "Alluri Sitharama Raju",
      state: "Andhra Pradesh",
      sourceName: "Authorized village record",
      sourceLink: "https://lgdirectory.gov.in/",
      status: "Verified",
      lastUpdated: new Date("2026-12-18T00:00:00.000Z"),
    }] : []);
  };
  Village.countDocuments = async () => 1;
  const { server, port } = await startServer();

  try {
    for (const [key, name] of expectedMandals) {
      const response = await fetch(`http://127.0.0.1:${port}/api/mandals/${key}/villages`);
      const body = await response.json();
      assert.equal(response.status, 200, `${name} should return a village response`);
      assert.equal(body.pagination.total, 1, `${name} should load its own verified village`);
      assert.equal(body.data[0].mandal, name);
      const filter = filters.at(-1);
      assert.equal(filter.status, "Verified");
      assert.equal(filter.district, "Alluri Sitharama Raju");
      assert.equal(filter.state, "Andhra Pradesh");
      assert.ok(filter.mandal.$in.length > 0);
    }
    assert.ok(filters[4].mandal.$in.includes("G Madugula"));
    assert.ok(filters[10].mandal.$in.includes("Peda Bayalu"));

    const notFound = await fetch(`http://127.0.0.1:${port}/api/mandals/outdated-mandal/villages`);
    assert.equal(notFound.status, 404);
    assert.equal(filters.length, 11);
  } finally {
    Mandal.findOne = originals.findOne;
    Village.find = originals.find;
    Village.countDocuments = originals.countDocuments;
    await stopServer(server);
  }
});

test("the explicit unverified option returns supplied rows with their status", async () => {
  const originals = { findOne: Mandal.findOne, find: Village.find, countDocuments: Village.countDocuments };
  let receivedFilter;
  const mandal = { key: "paderu", name: "Paderu" };
  Mandal.findOne = () => ({ lean: async () => mandal });
  Village.find = (filter) => {
    receivedFilter = filter;
    return queryBuilder([{
      _id: "507f1f77bcf86cd799439011",
      name: "Supplied Paderu village",
      mandal: "Paderu",
      district: "Alluri Sitharama Raju",
      state: "Andhra Pradesh",
      sourceName: "User-supplied list; not independently verified",
      sourceLink: "https://lgdirectory.gov.in/",
      status: "Unverified",
      lastUpdated: new Date("2026-12-18T00:00:00.000Z"),
    }]);
  };
  Village.countDocuments = async () => 1;
  const { server, port } = await startServer();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/mandals/paderu/villages?includeUnverified=true`);
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.deepEqual(receivedFilter.status, { $in: ["Verified", "Unverified"] });
    assert.equal(body.data[0].status, "Unverified");
    assert.equal(body.data[0].sourceName, "User-supplied list; not independently verified");
    assert.equal(body.data[0].mandal, "Paderu");
  } finally {
    Mandal.findOne = originals.findOne;
    Village.find = originals.find;
    Village.countDocuments = originals.countDocuments;
    await stopServer(server);
  }
});

test("global village search includes explicitly requested unverified records and normalizes legacy mandals", async () => {
  const originals = { find: Mandal.find, findVillages: Village.find, countDocuments: Village.countDocuments };
  let receivedFilter;
  Mandal.find = () => queryBuilder(expectedMandals.map(([key, name]) => ({ key, name })));
  Village.find = (filter) => {
    receivedFilter = filter;
    return queryBuilder([{
      _id: "507f1f77bcf86cd799439011",
      name: "PedaBayalu",
      mandal: "Peda Bayalu",
      district: "Alluri Sitharama Raju",
      state: "Andhra Pradesh",
      sourceName: "User-supplied list; not independently verified",
      sourceLink: "https://lgdirectory.gov.in/",
      status: "Unverified",
      lastUpdated: new Date("2026-12-18T00:00:00.000Z"),
    }]);
  };
  Village.countDocuments = async () => 1;
  const { server, port } = await startServer();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/mandals/search/villages?search=PedaBayalu&includeUnverified=true`);
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.deepEqual(receivedFilter.status, { $in: ["Verified", "Unverified"] });
    assert.equal(body.data[0].status, "Unverified");
    assert.equal(body.data[0].mandal, "Pedabayalu");
  } finally {
    Mandal.find = originals.find;
    Village.find = originals.findVillages;
    Village.countDocuments = originals.countDocuments;
    await stopServer(server);
  }
});
