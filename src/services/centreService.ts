import axios from "axios";

export type CentreCategory =
  | "Secretariat"
  | "CSC"
  | "Bank"
  | "Post Office"
  | "Hospital"
  | "School"
  | "Agriculture"
  | "Assistance"
  | "MeeSeva"
  | "Other";

export interface CentreCoordinates {
  latitude: number;
  longitude: number;
  status: "Verified";
  verifiedAt: string;
}

export interface CentreRecord {
  id: string;
  status: "Verified";
  name: string;
  district?: string;
  mandal?: string;
  village?: string;
  pinCode?: string;
  address?: string;
  contact?: string;
  category?: CentreCategory;
  hours?: string;
  services?: string[];
  coordinates?: CentreCoordinates;
  sourceLink: string;
  verifiedAt?: string;
  lastUpdated: string;
  distanceKm?: number;
}

export interface CentreFilters {
  search?: string;
  category?: CentreCategory | "";
  mandal?: string;
  village?: string;
  district?: string;
  page?: number;
  limit?: number;
}

export interface CentrePage {
  centres: CentreRecord[];
  page: number;
  pages: number;
  total: number;
  lastUpdated: string | null;
}

export interface CentreFacets {
  categories: string[];
  mandals: string[];
  villages: string[];
}

type RequestOptions = { signal?: AbortSignal };
type Location = { latitude: number; longitude: number };

const baseURL = (
  import.meta.env.VITE_API_BASE_URL?.trim() ||
  import.meta.env.VITE_SKILLS_EMPLOYMENT_API_URL?.trim() ||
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

function isVerifiedDate(value?: string): boolean {
  if (!value) return false;
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) && timestamp <= Date.now();
}

function isCentreRecord(value: unknown): value is CentreRecord {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return typeof record.id === "string"
    && record.status === "Verified"
    && typeof record.name === "string"
    && typeof record.sourceLink === "string"
    && typeof record.lastUpdated === "string";
}

function verifyRecords(data: unknown): CentreRecord[] {
  if (!Array.isArray(data) || !data.every(isCentreRecord)) {
    throw new Error("The centre API returned an invalid response.");
  }
  return data.filter((centre) =>
    isHttpSource(centre.sourceLink)
    && isVerifiedDate(centre.verifiedAt)
    && isVerifiedDate(centre.lastUpdated),
  );
}

function validatePage(payload: {
  data?: unknown;
  pagination?: { page?: unknown; pages?: unknown; total?: unknown };
  lastUpdated?: unknown;
}): CentrePage {
  const centres = verifyRecords(payload.data);
  const pagination = payload.pagination;
  if (!pagination
    || !Number.isInteger(pagination.page)
    || !Number.isInteger(pagination.pages)
    || !Number.isInteger(pagination.total)
    || (payload.lastUpdated !== null && typeof payload.lastUpdated !== "string")) {
    throw new Error("The centre API returned invalid pagination or update metadata.");
  }
  return {
    centres,
    page: pagination.page as number,
    pages: pagination.pages as number,
    total: pagination.total as number,
    lastUpdated: payload.lastUpdated as string | null,
  };
}

function filterParams(filters: CentreFilters) {
  return {
    ...(filters.search?.trim() ? { search: filters.search.trim() } : {}),
    ...(filters.category ? { category: filters.category } : {}),
    ...(filters.mandal ? { mandal: filters.mandal } : {}),
    ...(filters.village ? { village: filters.village } : {}),
    ...(filters.district ? { district: filters.district } : {}),
    page: filters.page ?? 1,
    limit: filters.limit ?? 20,
  };
}

function validateLocation(location: Location): void {
  if (!Number.isFinite(location.latitude) || location.latitude < -90 || location.latitude > 90
    || !Number.isFinite(location.longitude) || location.longitude < -180 || location.longitude > 180) {
    throw new Error("A valid latitude and longitude are required.");
  }
}

function validateFacets(payload: unknown): CentreFacets {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new Error("The centre filters API returned an invalid response.");
  }
  const facets = payload as Record<string, unknown>;
  if (!["categories", "mandals", "villages"].every((key) =>
    Array.isArray(facets[key]) && (facets[key] as unknown[]).every((item) => typeof item === "string"))) {
    throw new Error("The centre filters API returned invalid options.");
  }
  return {
    categories: facets.categories as string[],
    mandals: facets.mandals as string[],
    villages: facets.villages as string[],
  };
}

export const centreService = {
  async list(filters: CentreFilters = {}, options: RequestOptions = {}): Promise<CentrePage> {
    const response = await api.get("/centres", {
      params: filterParams(filters),
      signal: options.signal,
    });
    return validatePage(response.data);
  },

  async nearby(location: Location, filters: CentreFilters = {}, options: RequestOptions = {}): Promise<CentrePage> {
    validateLocation(location);
    const response = await api.get("/centres/nearby", {
      params: {
        ...filterParams(filters),
        latitude: location.latitude,
        longitude: location.longitude,
      },
      signal: options.signal,
    });
    const result = validatePage(response.data);
    if (result.centres.some((centre) => !Number.isFinite(centre.distanceKm))) {
      throw new Error("The nearby-centres API returned invalid distance data.");
    }
    return result;
  },

  async facets(filters: Pick<CentreFilters, "category" | "mandal"> = {}, options: RequestOptions = {}): Promise<CentreFacets> {
    const response = await api.get("/centres/facets", {
      params: {
        ...(filters.category ? { category: filters.category } : {}),
        ...(filters.mandal ? { mandal: filters.mandal } : {}),
      },
      signal: options.signal,
    });
    return validateFacets(response.data);
  },

  async getById(id: string, options: RequestOptions = {}): Promise<CentreRecord> {
    const response = await api.get<unknown>(`/centres/${encodeURIComponent(id)}`, {
      signal: options.signal,
    });
    if (!isCentreRecord(response.data)) {
      throw new Error("The centre details API returned an invalid record.");
    }
    return response.data;
  },

  async getVerifiedCentres(options: { district?: string } = {}): Promise<CentreRecord[]> {
    const centres: CentreRecord[] = [];
    let page = 1;
    let pages = 1;
    do {
      const result = await this.list({ page, limit: 100, district: options.district });
      centres.push(...result.centres);
      pages = Math.max(1, result.pages);
      page += 1;
    } while (page <= pages);
    return centres;
  },

  errorMessage(error: unknown, fallback: string): string {
    if (axios.isAxiosError<{ error?: string }>(error)) {
      if (typeof error.response?.data?.error === "string") return error.response.data.error;
      if (error.code === "ECONNABORTED") return fallback;
    }
    return error instanceof Error && error.message ? error.message : fallback;
  },
};
