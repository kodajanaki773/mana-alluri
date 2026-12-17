import axios from "axios";

export type RecordStatus = "Verified" | "Unverified";

export interface CourseRecord {
  id: string;
  status: RecordStatus;
  name: string;
  category: string;
  freePaid?: "Free" | "Paid";
  mode?: "Online" | "Offline";
  duration?: string;
  eligibility?: string;
  centreName?: string;
  centre?: string;
  address?: string;
  contact?: string;
  registration?: string;
  certificate?: string;
  seats?: number;
  deadline?: string;
  officialLink?: string;
  sourceLink: string;
  lastUpdated: string;
  mandal?: string;
}

export interface JobRecord {
  id: string;
  status: RecordStatus;
  title: string;
  employer: string;
  category: "Government" | "Private" | "IT" | "Work From Home" | "Rural" | "Women" | "Freshers" | "Part-Time";
  location?: string;
  qualification?: string;
  salary?: string;
  experience?: string;
  lastDate?: string;
  officialLink?: string;
  sourceLink: string;
  lastUpdated: string;
  mandal?: string;
}

export interface ApprenticeshipRecord {
  id: string;
  status: RecordStatus;
  company: string;
  trade: string;
  qualification?: string;
  location?: string;
  stipend?: string;
  duration?: string;
  deadline?: string;
  officialLink?: string;
  sourceLink: string;
  lastUpdated: string;
  mandal?: string;
}

export interface GovernmentProgramme {
  id: string;
  status: RecordStatus;
  name: string;
  officialLink?: string;
  sourceLink: string;
  lastUpdated: string;
}

export interface CentreRecord {
  id: string;
  status: RecordStatus;
  name: string;
  district?: string;
  mandal?: string;
  address: string;
  contact?: string;
  sourceLink: string;
  lastUpdated: string;
}

const baseURL = (
  import.meta.env.VITE_SKILLS_EMPLOYMENT_API_URL?.trim() ||
  import.meta.env.VITE_API_BASE_URL?.trim() ||
  "/api"
);
const api = axios.create({
  ...(baseURL ? { baseURL } : {}),
  timeout: 15000,
});

function isHttpSource(value: string): boolean {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

function deadlineIsCurrent(value: string): boolean {
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed)) return false;

  const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const isMidnightUtc = /^\d{4}-\d{2}-\d{2}T00:00:00(?:\.000)?Z$/.test(value);
  const endOfDeadlineDay = isDateOnly || isMidnightUtc
    ? Date.parse(`${value.slice(0, 10)}T23:59:59.999Z`)
    : parsed;
  return endOfDeadlineDay >= Date.now();
}

function isVerifiedAndCurrent<T extends {
  status: RecordStatus;
  sourceLink: string;
  lastUpdated: string;
  deadline?: string;
  lastDate?: string;
}>(record: T): boolean {
  if (record.status !== "Verified") return false;
  if (!isHttpSource(record.sourceLink)) return false;

  const updatedAt = Date.parse(record.lastUpdated);
  if (!Number.isFinite(updatedAt) || updatedAt > Date.now()) return false;

  const deadline = record.deadline ?? record.lastDate;
  if (!deadline) return true;
  return deadlineIsCurrent(deadline);
}

async function getRecords<T extends { status: RecordStatus; deadline?: string; lastDate?: string }>(path: string): Promise<T[]> {
  if (!baseURL) return [];
  const records: T[] = [];
  let page = 1;
  let totalPages = 1;

  do {
    const response = await api.get<{ data?: T[]; pagination?: { pages?: number } }>(path, {
      params: { page, limit: 100 },
    });
    const pageRecords = Array.isArray(response.data) ? response.data : response.data.data ?? [];
    records.push(...pageRecords.filter(isVerifiedAndCurrent));
    totalPages = Math.max(page, response.data.pagination?.pages ?? page);
    page += 1;
  } while (page <= totalPages);

  return records;
}

export const skillsEmploymentService = {
  isConfigured: Boolean(baseURL),
  getCourses: () => getRecords<CourseRecord>("/courses"),
  getCentres: () => getRecords<CentreRecord>("/centres"),
  getJobs: () => getRecords<JobRecord>("/jobs"),
  getApprenticeships: () => getRecords<ApprenticeshipRecord>("/apprenticeships"),
  getGovernmentProgrammes: () => getRecords<GovernmentProgramme>("/government-programmes"),
  getCourseById: async (id: string) => {
    if (!baseURL) return undefined;
    const response = await api.get<CourseRecord>(`/courses/${encodeURIComponent(id)}`);
    return isVerifiedAndCurrent(response.data) ? response.data : undefined;
  },
  getJobById: async (id: string) => {
    if (!baseURL) return undefined;
    const response = await api.get<JobRecord>(`/jobs/${encodeURIComponent(id)}`);
    return isVerifiedAndCurrent(response.data) ? response.data : undefined;
  },
  getApprenticeshipById: async (id: string) => {
    if (!baseURL) return undefined;
    const response = await api.get<ApprenticeshipRecord>(`/apprenticeships/${encodeURIComponent(id)}`);
    return isVerifiedAndCurrent(response.data) ? response.data : undefined;
  },
};
