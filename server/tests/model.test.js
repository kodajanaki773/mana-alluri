import test from "node:test";
import assert from "node:assert/strict";
import { Course, GramPanchayat, Grievance, Scheme, Village, VillageProject } from "../models/index.js";

test("user-supplied Gram Panchayats remain unverified until explicitly reviewed", async () => {
  const record = new GramPanchayat({
    key: "addakula",
    name: "Addakula",
    mandalKey: "koyyuru",
    mandal: "Koyyuru",
    district: "Alluri Sitharama Raju",
    state: "Andhra Pradesh",
    sourceName: "User-supplied list; not independently verified",
  });
  await record.validate();
  assert.equal(record.status, "Unverified");

  record.status = "Verified";
  await assert.rejects(record.validate(), /Verified Gram Panchayats need a verification date/);
});

test("a verified course requires an explicit verification date", async () => {
  const course = new Course({
    name: "Course entered for validation test",
    category: "Computer Basics",
    status: "Verified",
    sourceLink: "https://example.org/source",
  });
  await assert.rejects(course.validate(), /Verified records need a verification date/);
});

test("verified schemes require a source, verification date and complete guidance fields", async () => {
  const scheme = new Scheme({
    slug: "example-scheme",
    name: "Example scheme",
    department: "Example department",
    category: "Agriculture",
    scope: "Central",
    description: "Scheme description",
    beneficiaries: ["Farmers"],
    keywords: ["income"],
    eligibility: ["Eligibility"],
    benefits: ["Benefits"],
    documents: ["Documents"],
    applicationProcess: ["Application steps"],
    sourceLink: "https://example.gov.in/scheme",
    sourceName: "Example government department",
    officialLink: "https://example.gov.in/scheme",
    status: "Verified",
    verifiedAt: new Date("2026-12-13T00:00:00.000Z"),
  });
  await scheme.validate();
});

test("a verified scheme without a verification date is rejected", async () => {
  const scheme = new Scheme({
    slug: "unverified-date-scheme",
    name: "Example scheme",
    department: "Example department",
    category: "Agriculture",
    scope: "Central",
    description: "Scheme description",
    beneficiaries: ["Farmers"],
    keywords: ["income"],
    eligibility: ["Eligibility"],
    benefits: ["Benefits"],
    documents: ["Documents"],
    applicationProcess: ["Application steps"],
    sourceLink: "https://example.gov.in/scheme",
    sourceName: "Example government department",
    officialLink: "https://example.gov.in/scheme",
    status: "Verified",
  });
  await assert.rejects(scheme.validate(), /Verified records need a verification date/);
});

test("schemes require a beneficiary group and official source metadata", async () => {
  const scheme = new Scheme({
    slug: "incomplete-scheme",
    name: "Example scheme",
    department: "Example department",
    category: "Agriculture",
    scope: "Central",
    description: "Scheme description",
    eligibility: ["Eligibility"],
    benefits: ["Benefits"],
    documents: ["Documents"],
    applicationProcess: ["Application steps"],
    officialLink: "https://example.gov.in/scheme",
    sourceLink: "https://example.gov.in/scheme",
    sourceName: "Example government department",
    status: "Verified",
    verifiedAt: new Date("2026-12-17T00:00:00.000Z"),
  });
  await assert.rejects(scheme.validate(), /beneficiaries/);
});

test("grievances default to submitted with private optional contact details", async () => {
  const grievance = new Grievance({
    reference: "MA-260301-0123456789ABCDEF01234567",
    category: "Water",
    mandal: "Paderu",
    village: "Example village",
    description: "Water supply interruption",
    contact: "+91 9876543210",
  });
  await grievance.validate();
  assert.equal(grievance.status, "Submitted");
  assert.equal(Grievance.schema.path("contact").options.select, false);
  assert.equal(Grievance.schema.path("reference").options.unique, true);
});

test("village locations require verified source metadata and independently verified coordinates", async () => {
  const village = new Village({
    name: "Example village",
    mandal: "Paderu",
    district: "Alluri Sitharama Raju",
    state: "Andhra Pradesh",
    pinCode: "531024",
    sourceName: "Local Government Directory",
    sourceLink: "https://lgdirectory.gov.in/",
    status: "Verified",
    verifiedAt: new Date("2026-03-01T10:00:00.000Z"),
    coordinates: {
      latitude: 17.2,
      longitude: 82.4,
      status: "Verified",
    },
  });
  await assert.rejects(village.validate(), /Verified coordinates need a verification date/);

  village.coordinates.verifiedAt = new Date("2026-03-01T10:00:00.000Z");
  await village.validate();
  assert.equal(village.coordinates.status, "Verified");
});

test("village project progress is bounded and source attribution is required", async () => {
  const project = new VillageProject({
    villageId: "507f1f77bcf86cd799439011",
    name: "Example project",
    category: "Roads",
    location: "Example village",
    progressPercent: 101,
    sourceName: "District Works Department",
    sourceLink: "https://example.gov.in/projects",
  });
  await assert.rejects(project.validate(), /maximum allowed value \(100\)/);
});
