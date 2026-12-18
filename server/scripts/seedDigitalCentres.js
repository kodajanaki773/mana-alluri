import "dotenv/config";
import mongoose from "mongoose";
import { Centre } from "../models/index.js";

const district = "Alluri Sitharama Raju";
const state = "Andhra Pradesh";
const districtSource = "https://allurisitharamaraju.ap.gov.in/contact-us/";
const mandalSource = "https://allurisitharamaraju.ap.gov.in/mandals/";
const verifiedAt = new Date();

const mandals = [
  "Ananthagiri",
  "Araku Valley",
  "Chinthapalli",
  "Dumbriguda",
  "G. Madugula",
  "Gudem Kotha Veedhi",
  "Hukumpeta",
  "Koyyuru",
  "Munchingiputtu",
  "Paderu",
  "Pedabayalu",
];

async function main() {
  if (!process.env.MONGODB_URI?.trim()) throw new Error("MONGODB_URI is required.");
  await mongoose.connect(process.env.MONGODB_URI.trim(), { serverSelectionTimeoutMS: 10000 });

  const records = [
    {
      name: "Collector and District Magistrate Office",
      district,
      mandal: "Paderu",
      address: "Collector's Office, Alluri Sitharama Raju District, Paderu",
      category: "Secretariat",
      services: ["District administration", "Public certificates and welfare administration", "Grievance guidance"],
      sourceName: "Alluri Sitharama Raju District official contact page",
      sourceLink: districtSource,
      status: "Verified",
      active: true,
      verifiedAt,
      lastUpdated: verifiedAt,
    },
    ...mandals.map((mandal) => ({
      name: `${mandal} Mandal Revenue Office`,
      district,
      mandal,
      address: `Mandal Revenue Office, ${mandal}, ${district} District`,
      category: "Secretariat",
      services: ["Revenue administration", "Caste, income and nativity certificate guidance", "Pension and civil supply guidance"],
      sourceName: "Alluri Sitharama Raju District official mandals page",
      sourceLink: mandalSource,
      status: "Verified",
      active: true,
      verifiedAt,
      lastUpdated: verifiedAt,
    })),
  ];

  for (const record of records) {
    await Centre.updateOne(
      { name: record.name, district, mandal: record.mandal },
      {
        $set: record,
        $unset: { coordinates: "" },
      },
      { upsert: true },
    );
  }

  const stored = await Centre.countDocuments({
    district,
    status: "Verified",
    active: true,
  });
  console.log(`Seeded official district and mandal secretariat records; ${stored} verified centre records are active.`);
}

main()
  .catch((error) => {
    console.error("Digital centre seed failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState) await mongoose.disconnect();
  });
