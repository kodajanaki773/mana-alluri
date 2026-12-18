import "dotenv/config";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import { Mandal } from "../models/index.js";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const directoryPath = path.resolve(scriptDir, "../../src/data/alluriMandals.json");
const district = "Alluri Sitharama Raju";
const state = "Andhra Pradesh";
const sourceName = "District mandal list supplied for this project";

async function main() {
  if (!process.env.MONGODB_URI?.trim()) throw new Error("MONGODB_URI is required.");
  const records = JSON.parse(await readFile(directoryPath, "utf8"));
  if (!Array.isArray(records) || records.length !== 11) {
    throw new Error("The project mandal directory must contain exactly 11 records.");
  }
  const keys = new Set();
  const names = new Set();
  for (const [index, item] of records.entries()) {
    if (!item || typeof item.key !== "string" || typeof item.name !== "string"
      || typeof item.teluguName !== "string" || item.order !== index + 1
      || keys.has(item.key) || names.has(item.name.toLocaleLowerCase())) {
      throw new Error(`The mandal directory contains an invalid or duplicate entry at position ${index + 1}.`);
    }
    keys.add(item.key);
    names.add(item.name.toLocaleLowerCase());
  }

  await mongoose.connect(process.env.MONGODB_URI.trim(), { serverSelectionTimeoutMS: 10000 });
  const operations = records.map((item) => ({
    updateOne: {
      filter: { district, key: item.key },
      update: {
        $set: {
          ...item,
          district,
          state,
          sourceName,
        },
      },
      upsert: true,
    },
  }));
  await Mandal.bulkWrite(operations, { ordered: true });
  await Mandal.deleteMany({ district, key: { $nin: [...keys] } });

  const stored = await Mandal.find({ district, state }).sort({ order: 1 }).lean();
  if (stored.length !== records.length
    || stored.some((item, index) => item.key !== records[index].key || item.name !== records[index].name)) {
    throw new Error("MongoDB mandal directory verification failed.");
  }
  console.log(`Verified ${stored.length} canonical mandal records in MongoDB.`);
}

main()
  .catch((error) => {
    console.error("Mandal directory seed failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState) await mongoose.disconnect();
  });
