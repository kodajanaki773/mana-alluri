import axios from "axios";

export interface VerifiedCoordinates {
  latitude: number;
  longitude: number;
  status: "Verified";
  verifiedAt: string;
}

export interface VillageRecord {
  id: string;
  name: string;
  mandal: string;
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
    && typeof value.name === "string"
    && typeof value.mandal === "string"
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

export const villageService = {
  async listVillages(signal?: AbortSignal): Promise<VillageRecord[]> {
    const response = await api.get<{ data?: unknown }>("/villages", { signal });
    return assertArray(response.data.data, isVillage, "village records");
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
