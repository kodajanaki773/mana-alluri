import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const { Schema, model, models } = mongoose;

const recordFields = {
  status: { type: String, enum: ["Unverified", "Verified", "Rejected", "Expired"], default: "Unverified", index: true },
  sourceLink: { type: String, required: true, trim: true },
  sourceName: { type: String, trim: true, maxlength: 160 },
  officialLink: { type: String, trim: true },
  lastUpdated: { type: Date, required: true, default: Date.now },
  verifiedAt: Date,
  mandal: { type: String, trim: true },
  deadline: Date,
  lastDate: Date,
  expiresAt: Date,
  linkCheckStatus: { type: String, enum: ["Not checked", "Reachable", "Unreachable", "Needs review"], default: "Not checked" },
  linkCheckedAt: Date,
  linkCheckMessage: String,
};

const recordOptions = {
  timestamps: true,
  strict: "throw",
  toJSON: { virtuals: true, versionKey: false, transform: (_doc, value) => ({ ...value, id: value._id.toString(), _id: undefined }) },
  toObject: { virtuals: true },
};

function makeRecordSchema(fields) {
  const schema = new Schema({ ...recordFields, ...fields }, recordOptions);
  schema.pre("validate", function requireVerificationMetadata() {
    if (this.status === "Verified" && !this.verifiedAt) {
      this.invalidate("verifiedAt", "Verified records need a verification date.");
    }
  });
  return schema;
}

export const Course = models.Course || model("Course", makeRecordSchema({
  name: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true },
  freePaid: { type: String, enum: ["Free", "Paid"] },
  mode: { type: String, enum: ["Online", "Offline"] },
  duration: String,
  eligibility: String,
  centre: { type: Schema.Types.ObjectId, ref: "Centre" },
  centreName: String,
  address: String,
  contact: String,
  registration: String,
  certificate: String,
  seats: { type: Number, min: 0 },
}));

export const Centre = models.Centre || model("Centre", makeRecordSchema({
  name: { type: String, required: true, trim: true },
  district: { type: String, trim: true },
  village: { type: String, trim: true },
  pinCode: { type: String, trim: true, match: /^\d{6}$/ },
  address: { type: String, required: true, trim: true },
  contact: String,
  category: { type: String, enum: ["Secretariat", "CSC", "Bank", "Post Office", "Hospital", "School", "Agriculture", "Assistance", "MeeSeva", "Other"], trim: true },
  hours: { type: String, trim: true },
  services: [String],
  active: { type: Boolean, default: true },
  coordinates: new Schema({
    latitude: { type: Number, min: -90, max: 90, required: true },
    longitude: { type: Number, min: -180, max: 180, required: true },
    status: { type: String, enum: ["Unverified", "Verified"], default: "Unverified" },
    verifiedAt: Date,
    verifiedBy: { type: Schema.Types.ObjectId, ref: "AdminUser" },
  }, { _id: false, strict: "throw" }),
}));

export const Programme = models.Programme || model("Programme", makeRecordSchema({
  name: { type: String, required: true, trim: true },
  department: String,
  description: String,
  officialName: String,
}));

export const Scheme = models.Scheme || model("Scheme", makeRecordSchema({
  slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
  name: { type: String, required: true, trim: true },
  department: { type: String, required: true, trim: true },
  category: {
    type: String,
    required: true,
    enum: [
      "Agriculture", "Education", "Healthcare", "Tribal Welfare", "Women Welfare",
      "Pension", "Housing", "Employment and Skill Development", "Health",
      "Women and Child", "Financial Inclusion", "Entrepreneurship", "Employment",
      "Social Security", "Rural Development",
    ],
  },
  scope: { type: String, enum: ["Central", "Andhra Pradesh"], default: "Central", required: true },
  description: { type: String, required: true, trim: true },
  beneficiaries: {
    type: [{ type: String, enum: ["Farmers", "Students", "Women", "Tribal Communities", "Senior Citizens", "Disabled Persons", "General Public"] }],
    required: true,
    validate: (items) => items.length > 0,
  },
  keywords: { type: [{ type: String, trim: true, maxlength: 60 }], default: [] },
  eligibility: { type: [String], required: true, validate: (items) => items.length > 0 },
  benefits: { type: [String], required: true, validate: (items) => items.length > 0 },
  documents: { type: [String], required: true, validate: (items) => items.length > 0 },
  applicationProcess: { type: [String], required: true, validate: (items) => items.length > 0 },
  sourceName: { type: String, required: true, trim: true, maxlength: 160 },
  officialLink: { type: String, required: true, trim: true, match: /^https:\/\/\S+$/i },
  sourceLink: { type: String, required: true, trim: true, match: /^https:\/\/\S+$/i },
}));

export const Job = models.Job || model("Job", makeRecordSchema({
  title: { type: String, required: true, trim: true },
  employer: { type: String, required: true, trim: true },
  category: { type: String, required: true, enum: ["Government", "Private", "IT", "Work From Home", "Rural", "Women", "Freshers", "Part-Time"] },
  location: String,
  qualification: String,
  salary: String,
  experience: String,
}));

export const Apprenticeship = models.Apprenticeship || model("Apprenticeship", makeRecordSchema({
  company: { type: String, required: true, trim: true },
  trade: { type: String, required: true, trim: true },
  qualification: String,
  location: String,
  stipend: String,
  duration: String,
}));

export const Source = models.Source || model("Source", new Schema({
  name: { type: String, required: true, trim: true },
  url: { type: String, required: true, trim: true },
  sourceType: { type: String, enum: ["Official", "Other"], required: true },
  verifiedAt: Date,
  notes: String,
  status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
  linkCheckStatus: { type: String, enum: ["Not checked", "Reachable", "Unreachable", "Needs review"], default: "Not checked" },
  linkCheckedAt: Date,
  linkCheckMessage: String,
}, { timestamps: true, strict: "throw" }));

export const AuditHistory = models.AuditHistory || model("AuditHistory", new Schema({
  actor: { type: Schema.Types.ObjectId, ref: "AdminUser" },
  actorEmail: { type: String, required: true },
  action: { type: String, required: true },
  resourceType: { type: String, required: true },
  resourceId: { type: String, required: true },
  before: Schema.Types.Mixed,
  after: Schema.Types.Mixed,
  reason: String,
}, { timestamps: true, strict: "throw" }));

const grievanceHistorySchema = new Schema({
  status: { type: String, enum: ["Submitted", "Under Review", "Assigned", "In Progress", "Resolved", "Rejected"], required: true },
  message: { type: String, required: true, trim: true, maxlength: 500 },
  updatedBy: { type: Schema.Types.ObjectId, ref: "AdminUser" },
  updatedByEmail: { type: String, trim: true },
  createdAt: { type: Date, required: true, default: Date.now },
}, { _id: false, strict: "throw" });

export const GrievanceHistorySchema = grievanceHistorySchema;

const grievanceSchema = new Schema({
  reference: { type: String, required: true, unique: true, trim: true, uppercase: true },
  category: { type: String, required: true, trim: true, maxlength: 60 },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  district: { type: String, trim: true, maxlength: 100 },
  mandal: { type: String, required: true, trim: true, maxlength: 100 },
  gramPanchayat: { type: String, trim: true, maxlength: 120 },
  village: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, required: true, trim: true, maxlength: 2000 },
  reporterName: { type: String, trim: true, maxlength: 100, select: false },
  contact: { type: String, trim: true, maxlength: 30, select: false },
  department: { type: String, trim: true, maxlength: 120 },
  assignedOfficer: { type: String, trim: true, maxlength: 120 },
  attachments: [{
    fileName: { type: String, required: true, maxlength: 120 },
    contentType: { type: String, enum: ["image/jpeg", "image/png", "image/webp"], required: true },
    size: { type: Number, required: true, min: 1, max: 2 * 1024 * 1024 },
    data: { type: Buffer, required: true, select: false },
  }],
  status: { type: String, enum: ["Submitted", "Under Review", "Assigned", "In Progress", "Resolved", "Rejected"], default: "Submitted", required: true, index: true },
  statusHistory: { type: [grievanceHistorySchema], default: [] },
}, { timestamps: true, strict: "throw" });

grievanceSchema.pre("validate", function deriveLegacyTitle() {
  if (!this.title && this.description) this.title = this.description.trim().slice(0, 120);
});

export const Grievance = models.Grievance || model("Grievance", grievanceSchema);

Grievance.schema.index({ createdAt: -1 });
Grievance.schema.index({ status: 1, createdAt: -1 });

const coordinatesSchema = new Schema({
  latitude: { type: Number, min: -90, max: 90, required: true },
  longitude: { type: Number, min: -180, max: 180, required: true },
  status: { type: String, enum: ["Unverified", "Verified"], default: "Unverified" },
  verifiedAt: Date,
  verifiedBy: { type: Schema.Types.ObjectId, ref: "AdminUser" },
}, { _id: false, strict: "throw" });

coordinatesSchema.pre("validate", function requireCoordinateVerificationDate() {
  if (this.status === "Verified" && !this.verifiedAt) {
    this.invalidate("verifiedAt", "Verified coordinates need a verification date.");
  }
});

export const Village = models.Village || model("Village", makeRecordSchema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  teluguName: { type: String, trim: true, maxlength: 120 },
  mandal: { type: String, required: true, trim: true, maxlength: 100 },
  gramPanchayat: { type: String, trim: true, maxlength: 120 },
  lgdCode: { type: String, trim: true, maxlength: 30 },
  sourceCode: { type: String, trim: true, maxlength: 30 },
  district: { type: String, required: true, trim: true, maxlength: 100 },
  state: { type: String, required: true, trim: true, maxlength: 100 },
  pinCode: { type: String, trim: true, match: /^[1-9][0-9]{5}$/ },
  coordinates: coordinatesSchema,
  sourceName: { type: String, required: true, trim: true, maxlength: 160 },
}));

const mandalSchema = new Schema({
  key: { type: String, required: true, trim: true, lowercase: true },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  teluguName: { type: String, required: true, trim: true, maxlength: 100 },
  district: { type: String, required: true, trim: true, maxlength: 100 },
  state: { type: String, required: true, trim: true, maxlength: 100 },
  order: { type: Number, required: true, min: 1, max: 11 },
  sourceName: { type: String, required: true, trim: true, maxlength: 160 },
}, { timestamps: true, strict: "throw" });

mandalSchema.index({ district: 1, key: 1 }, { unique: true });
mandalSchema.index({ district: 1, order: 1 });

export const Mandal = models.Mandal || model("Mandal", mandalSchema);

const gramPanchayatSchema = new Schema({
  key: { type: String, required: true, trim: true, lowercase: true },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  mandalKey: { type: String, required: true, trim: true, lowercase: true },
  mandal: { type: String, required: true, trim: true, maxlength: 100 },
  district: { type: String, required: true, trim: true, maxlength: 100 },
  state: { type: String, required: true, trim: true, maxlength: 100 },
  status: { type: String, enum: ["Unverified", "Verified", "Rejected", "Expired"], default: "Unverified", index: true },
  sourceName: { type: String, required: true, trim: true, maxlength: 160 },
  verifiedAt: Date,
}, {
  timestamps: true,
  strict: "throw",
  toJSON: {
    virtuals: true,
    versionKey: false,
    transform: (_doc, value) => ({ ...value, id: value._id.toString(), _id: undefined }),
  },
});

gramPanchayatSchema.pre("validate", function requireGramPanchayatVerificationDate() {
  if (this.status === "Verified" && !this.verifiedAt) {
    this.invalidate("verifiedAt", "Verified Gram Panchayats need a verification date.");
  }
});
gramPanchayatSchema.index({ mandalKey: 1, key: 1 }, { unique: true });
gramPanchayatSchema.index({ district: 1, mandalKey: 1, name: 1 });

export const GramPanchayat = models.GramPanchayat || model("GramPanchayat", gramPanchayatSchema);

export const VillageService = models.VillageService || model("VillageService", makeRecordSchema({
  villageId: { type: Schema.Types.ObjectId, ref: "Village", required: true, index: true },
  category: { type: String, required: true, enum: ["Water", "Roads", "Electricity", "School", "Health", "Sanitation", "Service Centre"] },
  name: { type: String, required: true, trim: true, maxlength: 160 },
  details: { type: String, required: true, trim: true, maxlength: 2000 },
  sourceName: { type: String, required: true, trim: true, maxlength: 160 },
}));

export const VillageProject = models.VillageProject || model("VillageProject", makeRecordSchema({
  villageId: { type: Schema.Types.ObjectId, ref: "Village", required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 160 },
  category: { type: String, required: true, trim: true, maxlength: 100 },
  location: { type: String, required: true, trim: true, maxlength: 200 },
  budget: { type: Number, min: 0 },
  startDate: Date,
  expectedCompletionDate: Date,
  progressPercent: { type: Number, min: 0, max: 100 },
  projectStatus: { type: String, enum: ["Planned", "In Progress", "Completed", "On Hold"] },
  sourceName: { type: String, required: true, trim: true, maxlength: 160 },
}));

export const VillageReport = models.VillageReport || model("VillageReport", makeRecordSchema({
  villageId: { type: Schema.Types.ObjectId, ref: "Village", required: true, index: true },
  category: { type: String, required: true, enum: ["Water", "Roads", "Electricity", "Drainage", "Sanitation", "Health", "Education", "Other"] },
  title: { type: String, required: true, trim: true, maxlength: 160 },
  description: { type: String, required: true, trim: true, maxlength: 2000 },
  reportedAt: { type: Date, required: true, default: Date.now },
  sourceName: { type: String, required: true, trim: true, maxlength: 160 },
}));

const newsImageVariantSchema = new Schema({
  storageKey: { type: String, required: true, match: /^[a-f\d-]+\.webp$/i },
  width: { type: Number, required: true, min: 1, max: 1600 },
  height: { type: Number, required: true, min: 1, max: 1600 },
  size: { type: Number, required: true, min: 1 },
}, { _id: false, strict: "throw" });

export const NewsImage = models.NewsImage || model("NewsImage", new Schema({
  category: {
    type: String,
    required: true,
    enum: ["district", "mandal", "village", "program", "health", "education", "farmer", "job", "skill", "cultural", "sports", "community", "awareness"],
  },
  altText: { type: String, required: true, trim: true, maxlength: 300 },
  caption: { type: String, trim: true, maxlength: 300 },
  variants: {
    type: [newsImageVariantSchema],
    required: true,
    validate: (items) => items.length > 0 && items.length <= 3,
  },
  uploadedBy: { type: Schema.Types.ObjectId, ref: "AdminUser", required: true },
}, {
  timestamps: true,
  strict: "throw",
  toJSON: {
    virtuals: true,
    versionKey: false,
    transform: (_doc, value) => ({ ...value, id: value._id.toString(), _id: undefined }),
  },
}));

export const NewsEvent = models.NewsEvent || model("NewsEvent", makeRecordSchema({
  kind: { type: String, enum: ["News", "Announcement", "Notification"], required: true, default: "News" },
  title: { type: String, required: true, trim: true, maxlength: 180 },
  description: { type: String, trim: true, maxlength: 3000 },
  category: {
    type: String,
    required: true,
    enum: ["district", "mandal", "village", "program", "health", "education", "farmer", "job", "skill", "cultural", "sports", "community", "awareness"],
  },
  notificationType: {
    type: String,
    enum: ["schemes", "agriculture", "weather", "healthCamps", "jobs", "education", "sports", "travel", "villageNotices", "complaintStatus"],
  },
  eventDate: Date,
  venue: { type: String, trim: true, maxlength: 200 },
  organizer: { type: String, trim: true, maxlength: 160 },
  department: { type: String, trim: true, maxlength: 160 },
  district: { type: String, trim: true, maxlength: 100, default: "Alluri Sitharama Raju" },
  mandal: { type: String, trim: true, maxlength: 100 },
  village: { type: String, trim: true, maxlength: 120 },
  featuredImageId: { type: Schema.Types.ObjectId, ref: "NewsImage" },
  imageIds: [{ type: Schema.Types.ObjectId, ref: "NewsImage" }],
  latest: { type: Boolean, default: false },
  sourceName: { type: String, required: true, trim: true, maxlength: 160 },
}));

NewsEvent.schema.index({ status: 1, kind: 1, eventDate: -1 });

export const WeatherCache = models.WeatherCache || model("WeatherCache", new Schema({
  key: { type: String, required: true, unique: true },
  latitude: { type: Number, required: true, min: -90, max: 90 },
  longitude: { type: Number, required: true, min: -180, max: 180 },
  forecast: { type: Schema.Types.Mixed, required: true },
  fetchedAt: { type: Date, required: true },
  expiresAt: { type: Date, required: true },
}, { timestamps: true, strict: "throw" }));

WeatherCache.schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const adminSchema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ["admin", "editor", "reviewer"], required: true },
  active: { type: Boolean, default: true },
  tokenVersion: { type: Number, min: 0, default: 0, select: false },
  failedLoginCount: { type: Number, default: 0 },
  lockedUntil: Date,
}, { timestamps: true, strict: "throw" });

adminSchema.methods.verifyPassword = function verifyPassword(password) {
  return bcrypt.compare(password, this.passwordHash);
};

adminSchema.statics.hashPassword = function hashPassword(password) {
  return bcrypt.hash(password, 12);
};

export const AdminUser = models.AdminUser || model("AdminUser", adminSchema);

export const resourceModels = {
  courses: Course,
  centres: Centre,
  "government-programmes": Programme,
  schemes: Scheme,
  jobs: Job,
  apprenticeships: Apprenticeship,
  villages: Village,
  "village-services": VillageService,
  "village-projects": VillageProject,
  "village-reports": VillageReport,
  "news-events": NewsEvent,
};

export const searchableFields = {
  courses: ["name", "category", "centreName", "mandal"],
  centres: ["name", "village", "mandal", "district", "services", "address", "pinCode", "category"],
  "government-programmes": ["name", "department", "description"],
  jobs: ["title", "employer", "location", "qualification", "category", "mandal"],
  apprenticeships: ["company", "trade", "location", "qualification", "mandal"],
  villages: ["name", "teluguName", "mandal", "gramPanchayat", "lgdCode", "sourceCode", "district", "state"],
  "village-services": ["name", "details", "category", "mandal"],
  "village-projects": ["name", "category", "location", "mandal"],
  "village-reports": ["title", "description", "category", "mandal"],
  "news-events": ["title", "description", "category", "notificationType", "mandal", "village", "venue", "organizer", "department", "district"],
  schemes: ["name", "description", "category", "department"],
};
