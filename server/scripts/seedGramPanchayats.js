import "dotenv/config";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import { GramPanchayat, Mandal } from "../models/index.js";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const directoryPath = path.resolve(scriptDir, "../../src/data/alluriGramPanchayats.json");
const district = "Alluri Sitharama Raju";
const state = "Andhra Pradesh";
const sourceName = "User-supplied Gram Panchayat list; not independently verified";
const expectedCount = 244;

function makeKey(name) {
  return name.normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function main() {
  if (!process.env.MONGODB_URI?.trim()) throw new Error("MONGODB_URI is required.");
  const groupedRecords = JSON.parse(await readFile(directoryPath, "utf8"));
  if (!groupedRecords || typeof groupedRecords !== "object" || Array.isArray(groupedRecords)) {
    throw new Error("The project Gram Panchayat directory must be an object grouped by mandal key.");
  }

  await mongoose.connect(process.env.MONGODB_URI.trim(), { serverSelectionTimeoutMS: 10000 });
  const mandals = await Mandal.find({ district, state }).lean();
  const mandalByKey = new Map(mandals.map((mandal) => [mandal.key, mandal]));
  const providedKeys = Object.keys(groupedRecords).sort();
  const canonicalKeys = [...mandalByKey.keys()].sort();
  if (mandals.length !== 11 || JSON.stringify(providedKeys) !== JSON.stringify(canonicalKeys)) {
    throw new Error("The Gram Panchayat directory must contain exactly the 11 canonical district mandals.");
  }

  const seen = new Set();
  const records = [];
  for (const [mandalKey, names] of Object.entries(groupedRecords)) {
    if (!Array.isArray(names) || names.length === 0) {
      throw new Error(`The Gram Panchayat list for ${mandalKey} must not be empty.`);
    }
    const mandal = mandalByKey.get(mandalKey);
    for (const name of names) {
      if (typeof name !== "string" || !name.trim()) {
        throw new Error(`The Gram Panchayat list for ${mandalKey} contains an invalid name.`);
      }
      const key = makeKey(name);
      const identity = `${mandalKey}:${key}`;
      if (!key || seen.has(identity)) {
        throw new Error(`The Gram Panchayat list contains an invalid or duplicate entry: ${mandalKey}/${name}.`);
      }
      seen.add(identity);
      records.push({
        key,
        name: name.trim(),
        mandalKey,
        mandal: mandal.name,
        district,
        state,
      });
    }
  }
  if (records.length !== expectedCount) {
    throw new Error(`Expected exactly ${expectedCount} Gram Panchayat names; found ${records.length}.`);
  }

  const operations = records.map((record) => ({
    updateOne: {
      filter: { district, mandalKey: record.mandalKey, key: record.key },
      update: {
        $set: { ...record, sourceName },
        $setOnInsert: { status: "Unverified" },
      },
      upsert: true,
    },
  }));
  await GramPanchayat.bulkWrite(operations, { ordered: true });
  await GramPanchayat.deleteMany({
    district,
    $nor: records.map(({ mandalKey, key }) => ({ mandalKey, key })),
  });

  const stored = await GramPanchayat.find({ district, state }).lean();
  const storedKeys = new Set(stored.map((record) => `${record.mandalKey}:${record.key}`));
  if (stored.length !== records.length || records.some((record) => !storedKeys.has(`${record.mandalKey}:${record.key}`))) {
    throw new Error("MongoDB Gram Panchayat directory verification failed.");
  }
  console.log(`Verified ${stored.length} Gram Panchayat records in MongoDB; all remain unverified until reviewed.`);
}

main()
  .catch((error) => {
    console.error("Gram Panchayat seed failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState) await mongoose.disconnect();
  });
