import axios from "axios";

export interface VerifiedCoordinates {
  latitude: number;
  longitude: number;
  status: "Verified";
  verifiedAt: string;
}

export interface VillageRecord {
  id: string;
  status: "Verified" | "Unverified";
  name: string;
  teluguName?: string;
  mandal: string;
  gramPanchayat?: string;
  lgdCode?: string;
  sourceCode?: string;
  district: string;
  state: string;
  pinCode?: string;
  coordinates?: VerifiedCoordinates;
  sourceName: string;
  sourceLink: string;
  lastUpdated: string;
}

export interface VillageServiceRecord {
  id: string;
  villageId: string;
  category: string;
  name: string;
  details: string;
  sourceName: string;
  sourceLink: string;
  lastUpdated: string;
}

export interface VillageProjectRecord {
  id: string;
  villageId: string;
  name: string;
  category: string;
  location: string;
  budget?: number;
  startDate?: string;
  expectedCompletionDate?: string;
  progressPercent?: number;
  projectStatus?: "Planned" | "In Progress" | "Completed" | "On Hold";
  sourceName: string;
  sourceLink: string;
  lastUpdated: string;
}

export interface VillageReportRecord {
  id: string;
  villageId: string;
  category: string;
  title: string;
  description: string;
  reportedAt: string;
  sourceName: string;
  sourceLink: string;
  lastUpdated: string;
}

export interface VillageDashboard {
  village: VillageRecord;
  services: VillageServiceRecord[];
  projects: VillageProjectRecord[];
  reports: VillageReportRecord[];
  lastUpdated: string | null;
}

export interface MandalRecord {
  id: string;
  key: string;
  name: string;
  teluguName: string;
  district: string;
  state: string;
  order: number;
  sourceName: string;
  lastUpdated: string;
}

export interface GramPanchayatRecord {
  id: string;
  key: string;
  name: string;
  mandalKey: string;
  mandal: string;
  district: string;
  state: string;
  status: "Verified" | "Unverified";
  sourceName: string;
  lastUpdated: string;
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL?.trim() || "/api",
  timeout: 15000,
});

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isVillage(value: unknown): value is VillageRecord {
  if (!isRecord(value)) return false;
  const coordinates = value.coordinates;
  return typeof value.id === "string"
    && (value.status === "Verified" || value.status === "Unverified")
    && typeof value.name === "string"
    && (value.teluguName === undefined || typeof value.teluguName === "string")
    && typeof value.mandal === "string"
    && (value.lgdCode === undefined || typeof value.lgdCode === "string")
    && (value.sourceCode === undefined || typeof value.sourceCode === "string")
    && typeof value.district === "string"
    && typeof value.state === "string"
    && typeof value.sourceName === "string"
    && typeof value.sourceLink === "string"
    && typeof value.lastUpdated === "string"
    && (!coordinates || (
      isRecord(coordinates)
      && coordinates.status === "Verified"
      && isFiniteNumber(coordinates.latitude)
      && coordinates.latitude >= -90
      && coordinates.latitude <= 90
      && isFiniteNumber(coordinates.longitude)
      && coordinates.longitude >= -180
      && coordinates.longitude <= 180
      && typeof coordinates.verifiedAt === "string"
    ));
}

function isVillageService(value: unknown): value is VillageServiceRecord {
  return isRecord(value)
    && typeof value.id === "string"
    && typeof value.villageId === "string"
    && typeof value.category === "string"
    && typeof value.name === "string"
    && typeof value.details === "string"
    && typeof value.sourceName === "string"
    && typeof value.sourceLink === "string"
    && typeof value.lastUpdated === "string";
}

function isVillageProject(value: unknown): value is VillageProjectRecord {
  return isRecord(value)
    && typeof value.id === "string"
    && typeof value.villageId === "string"
    && typeof value.name === "string"
    && typeof value.category === "string"
    && typeof value.location === "string"
    && typeof value.sourceName === "string"
    && typeof value.sourceLink === "string"
    && typeof value.lastUpdated === "string";
}

function isVillageReport(value: unknown): value is VillageReportRecord {
  return isRecord(value)
    && typeof value.id === "string"
    && typeof value.villageId === "string"
    && typeof value.category === "string"
    && typeof value.title === "string"
    && typeof value.description === "string"
    && typeof value.reportedAt === "string"
    && typeof value.sourceName === "string"
    && typeof value.sourceLink === "string"
    && typeof value.lastUpdated === "string";
}

function isVillageDashboard(value: unknown): value is VillageDashboard {
  return isRecord(value)
    && isVillage(value.village)
    && Array.isArray(value.services) && value.services.every(isVillageService)
    && Array.isArray(value.projects) && value.projects.every(isVillageProject)
    && Array.isArray(value.reports) && value.reports.every(isVillageReport)
    && (value.lastUpdated === null || typeof value.lastUpdated === "string");
}

function assertArray<T>(data: unknown, isItem: (item: unknown) => item is T, label: string): T[] {
  if (!Array.isArray(data) || !data.every(isItem)) {
    throw new Error(`The village service returned invalid ${label}.`);
  }
  return data;
}

function isMandal(value: unknown): value is MandalRecord {
  return isRecord(value)
    && typeof value.id === "string"
    && typeof value.key === "string"
    && typeof value.name === "string"
    && typeof value.teluguName === "string"
    && typeof value.district === "string"
    && typeof value.state === "string"
    && typeof value.order === "number"
    && typeof value.sourceName === "string"
    && typeof value.lastUpdated === "string";
}

function isGramPanchayat(value: unknown): value is GramPanchayatRecord {
  return isRecord(value)
    && typeof value.id === "string"
    && typeof value.key === "string"
    && typeof value.name === "string"
    && typeof value.mandalKey === "string"
    && typeof value.mandal === "string"
    && typeof value.district === "string"
    && typeof value.state === "string"
    && (value.status === "Verified" || value.status === "Unverified")
    && typeof value.sourceName === "string"
    && typeof value.lastUpdated === "string";
}

async function loadVillagePages(
  endpoint: string,
  params: Record<string, string>,
  signal?: AbortSignal,
): Promise<VillageRecord[]> {
  const records: VillageRecord[] = [];
  let page = 1;
  let pages = 1;
  do {
    const response = await api.get<{
      data?: unknown;
      pagination?: { pages?: number };
    }>(endpoint, { params: { ...params, page, limit: 100 }, signal });
    const pageCount = response.data.pagination?.pages;
    if (typeof pageCount !== "number" || !Number.isInteger(pageCount) || pageCount < 0) {
      throw new Error("The village service returned invalid pagination.");
    }
    records.push(...assertArray(response.data.data, isVillage, "village records"));
    pages = pageCount;
    page += 1;
  } while (page <= pages);
  return records;
}

async function loadGramPanchayatPages(search: string, signal?: AbortSignal): Promise<GramPanchayatRecord[]> {
  const records: GramPanchayatRecord[] = [];
  let page = 1;
  let pages = 1;
  do {
    const response = await api.get<{
      data?: unknown;
      pagination?: { pages?: number };
    }>("/mandals/search/gram-panchayats", {
      params: { search, page, limit: 100 },
      signal,
    });
    const pageCount = response.data.pagination?.pages;
    if (typeof pageCount !== "number" || !Number.isInteger(pageCount) || pageCount < 0) {
      throw new Error("The Gram Panchayat service returned invalid pagination.");
    }
    records.push(...assertArray(response.data.data, isGramPanchayat, "Gram Panchayat records"));
    pages = pageCount;
    page += 1;
  } while (page <= pages);
  return records;
}

export const villageService = {
  async listMandals(search = "", signal?: AbortSignal): Promise<MandalRecord[]> {
    const response = await api.get<{ data?: unknown }>("/mandals", {
      params: search.trim() ? { search: search.trim() } : {},
      signal,
    });
    return assertArray(response.data.data, isMandal, "mandal records");
  },

  async listVillages(signal?: AbortSignal): Promise<VillageRecord[]> {
    return loadVillagePages("/villages", {}, signal);
  },

  async searchVillages(search: string, signal?: AbortSignal, includeUnverified = false): Promise<VillageRecord[]> {
    return loadVillagePages(
      "/mandals/search/villages",
      { search, ...(includeUnverified ? { includeUnverified: "true" } : {}) },
      signal,
    );
  },

  async listMandalVillages(
    mandalKey: string,
    signal?: AbortSignal,
    includeUnverified = false,
  ): Promise<VillageRecord[]> {
    return loadVillagePages(
      `/mandals/${encodeURIComponent(mandalKey)}/villages`,
      includeUnverified ? { includeUnverified: "true" } : {},
      signal,
    );
  },

  async listMandalGramPanchayats(mandalKey: string, signal?: AbortSignal): Promise<GramPanchayatRecord[]> {
    const response = await api.get<{ data?: unknown }>(
      `/mandals/${encodeURIComponent(mandalKey)}/gram-panchayats`,
      { signal },
    );
    return assertArray(response.data.data, isGramPanchayat, "Gram Panchayat records");
  },

  async searchGramPanchayats(search: string, signal?: AbortSignal): Promise<GramPanchayatRecord[]> {
    return loadGramPanchayatPages(search, signal);
  },

  async getVillage(id: string, signal?: AbortSignal): Promise<VillageRecord> {
    const response = await api.get<unknown>(`/villages/${encodeURIComponent(id)}`, { signal });
    if (!isVillage(response.data)) throw new Error("The village service returned an invalid village record.");
    return response.data;
  },

  async getDashboard(id: string, signal?: AbortSignal): Promise<VillageDashboard> {
    const response = await api.get<unknown>(`/villages/${encodeURIComponent(id)}/dashboard`, { signal });
    if (!isVillageDashboard(response.data)) {
      throw new Error("The village service returned an invalid dashboard.");
    }
    return response.data;
  },
};

export function getVillageError(error: unknown, fallback: string): string {
  if (axios.isAxiosError<{ error?: string }>(error)) {
    const apiMessage = error.response?.data?.error?.trim();
    return error.response && error.response.status < 500 && apiMessage ? apiMessage : fallback;
  }
  return error instanceof Error ? error.message : fallback;
}
