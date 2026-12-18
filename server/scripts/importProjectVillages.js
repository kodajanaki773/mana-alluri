import "dotenv/config";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import ts from "typescript";
import { Village } from "../models/index.js";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(scriptDir, "../../src/data");
const district = "Alluri Sitharama Raju";
const state = "Andhra Pradesh";
const directoryUrl = "https://lgdirectory.gov.in/";
const sources = [
  { file: "ananthagiriVillages.json", mandal: "Ananthagiri", expected: 320 },
  { file: "arakuValleyVillages.json", mandal: "Araku Valley", expected: 170 },
  { file: "chinthapalliVillages.ts", mandal: "Chinthapalli", expected: 248 },
  { file: "dumbrigudaVillages.ts", mandal: "Dumbriguda", expected: 88 },
  { file: "gMadugulaVillages.json", mandal: "G. Madugula", expected: 119 },
  { file: "gudemKothaVeedhiVillages.json", mandal: "Gudem Kotha Veedhi", expected: 173 },
  { file: "hukumpetaVillages.json", mandal: "Hukumpeta", expected: 169 },
  { file: "koyyuruVillages.json", mandal: "Koyyuru", expected: 165 },
  { file: "munchingiputtuVillages.json", mandal: "Munchingiputtu", expected: 326 },
  { file: "paderuVillages.ts", mandal: "Paderu", expected: 211 },
  { file: "pedaBayaluVillages.ts", mandal: "Pedabayalu", expected: 274 },
];

function unwrap(expression) {
  let value = expression;
  while (value && (
    ts.isAsExpression(value)
    || ts.isSatisfiesExpression(value)
    || ts.isTypeAssertionExpression(value)
  )) value = value.expression;
  return value;
}

function readTypeScriptValue(expression, sourceFile) {
  const value = unwrap(expression);
  if (ts.isStringLiteralLike(value)) return value.text;
  if (ts.isObjectLiteralExpression(value)) {
    const record = {};
    for (const property of value.properties) {
      if (!ts.isPropertyAssignment(property)) continue;
      const key = property.name.getText(sourceFile).replace(/^['"]|['"]$/g, "");
      record[key] = readTypeScriptValue(property.initializer, sourceFile);
    }
    return record;
  }
  throw new Error(`Unsupported village data expression in ${sourceFile.fileName}.`);
}

async function loadSourceRows(file) {
  const sourcePath = path.join(dataDir, file);
  if (file.endsWith(".json")) {
    const parsed = JSON.parse(await readFile(sourcePath, "utf8"));
    if (Array.isArray(parsed)) return parsed;
    if (Array.isArray(parsed.entries)) return parsed.entries;
    throw new Error(`Expected a village array in ${file}.`);
  }

  const text = await readFile(sourcePath, "utf8");
  const sourceFile = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const declaration = sourceFile.statements
    .filter(ts.isVariableStatement)
    .flatMap((statement) => [...statement.declarationList.declarations])
    .find((item) => {
      const value = unwrap(item.initializer);
      return value && ts.isArrayLiteralExpression(value);
    });
  const array = declaration && unwrap(declaration.initializer);
  if (!array || !ts.isArrayLiteralExpression(array)) throw new Error(`Expected a village array in ${file}.`);
  return array.elements.map((element) => readTypeScriptValue(element, sourceFile));
}

function normalizeRow(row, source, index) {
  const entry = typeof row === "string" ? { name: row } : row;
  if (!entry || typeof entry !== "object" || typeof entry.name !== "string" || !entry.name.trim()) {
    throw new Error(`Missing village name in ${source.file} row ${index + 1}.`);
  }
  const sourceName = `User-supplied list; not independently verified (${source.file})`;
  const id = createHash("sha256").update(`${source.file}:${index + 1}`).digest("hex").slice(0, 24);
  return {
    _id: new mongoose.Types.ObjectId(id),
    name: entry.name.trim(),
    ...(typeof entry.teluguName === "string" && entry.teluguName.trim()
      ? { teluguName: entry.teluguName.trim() }
      : {}),
    mandal: source.mandal,
    ...(typeof entry.gramPanchayat === "string" && entry.gramPanchayat.trim()
      ? { gramPanchayat: entry.gramPanchayat.trim() }
      : {}),
    ...(typeof entry.lgdCode === "string" && entry.lgdCode.trim()
      ? { lgdCode: entry.lgdCode.trim() }
      : {}),
    ...(typeof entry.villageCode === "string" && entry.villageCode.trim()
      ? { sourceCode: entry.villageCode.trim() }
      : {}),
    district,
    state,
    sourceName,
    sourceLink: directoryUrl,
    status: "Unverified",
    lastUpdated: new Date(),
  };
}

async function loadRecords() {
  const records = [];
  for (const source of sources) {
    const rows = await loadSourceRows(source.file);
    if (rows.length !== source.expected) {
      throw new Error(`${source.file} contains ${rows.length} rows; expected ${source.expected}.`);
    }
    records.push(...rows.map((row, index) => normalizeRow(row, source, index)));
  }
  const ids = new Set(records.map((record) => record._id.toString()));
  if (ids.size !== records.length) throw new Error("Generated import identifiers are not unique.");
  for (const record of records) await new Village(record).validate();
  return records;
}

function summarize(records) {
  const countsByMandal = Object.fromEntries(
    sources.map((source) => [source.mandal, records.filter((record) => record.mandal === source.mandal).length]),
  );
  const nameCounts = new Map();
  for (const record of records) {
    const key = `${record.mandal}\u0000${record.name.toLocaleLowerCase()}`;
    nameCounts.set(key, (nameCounts.get(key) ?? 0) + 1);
  }
  const repeatedNames = [...nameCounts.values()].filter((count) => count > 1).length;
  return {
    records: records.length,
    rowsWithLgdCode: records.filter((record) => record.lgdCode).length,
    rowsWithProvidedCode: records.filter((record) => record.sourceCode).length,
    rowsWithGramPanchayat: records.filter((record) => record.gramPanchayat).length,
    repeatedNameGroups: repeatedNames,
    status: "Unverified",
    countsByMandal,
    absentMandalLists: [],
  };
}

async function main() {
  const records = await loadRecords();
  const report = summarize(records);
  console.log("Village import preflight:", JSON.stringify(report, null, 2));
  if (!process.argv.includes("--apply")) {
    console.log("Dry run only. Re-run with --apply to import as Unverified.");
    return;
  }

  const uri = process.env.MONGODB_URI?.trim() || "mongodb://127.0.0.1:27017/mana_alluri_skills";
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  const ids = records.map((record) => record._id);
  const existing = await Village.countDocuments({ _id: { $in: ids } });
  const operations = records.map((record) => ({
    updateOne: {
      filter: { _id: record._id },
      update: {
        $set: record,
        ...(typeof record.teluguName !== "string" && typeof record.sourceCode !== "string"
          ? { $unset: { teluguName: "", sourceCode: "" } }
          : typeof record.teluguName !== "string"
            ? { $unset: { teluguName: "" } }
            : typeof record.sourceCode !== "string"
              ? { $unset: { sourceCode: "" } }
              : {}),
      },
      upsert: true,
    },
  }));
  const result = await Village.bulkWrite(operations, { ordered: true });
  const imported = await Village.countDocuments({ _id: { $in: ids }, status: "Unverified" });
  if (imported !== records.length) {
    throw new Error(`Post-import verification found ${imported} unverified records; expected ${records.length}.`);
  }
  console.log(JSON.stringify({
    existingRecords: existing,
    insertedRecords: result.upsertedCount,
    totalSourceRows: records.length,
    matchingUnverifiedRecords: imported,
    publicRecordsCreated: 0,
  }, null, 2));
}

main()
  .catch((error) => {
    console.error("Village import failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState) await mongoose.disconnect();
  });
