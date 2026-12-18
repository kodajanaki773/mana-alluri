import axios from "axios";

export type AgricultureCategory =
  | "schemes" | "advisory" | "irrigation" | "soil" | "inputs" | "training"
  | "centres" | "insurance" | "subsidies" | "organic" | "livestock";

export interface AgricultureRecord {
  id: string;
  title: string;
  category: AgricultureCategory;
  crop?: string;
  mandal?: string;
  status: "Verified" | "Unverified";
  source?: string;
  lastVerified?: string;
  officialLink?: string;
  announced?: string;
  price?: never;
}

export interface AgricultureFilters {
  search?: string;
  crop?: string;
  mandal?: string | "all";
  category?: AgricultureCategory | "all";
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL?.trim() || "/api",
  timeout: 15000,
});

interface ApiRecord {
  id?: unknown;
  slug?: unknown;
  name?: unknown;
  title?: unknown;
  category?: unknown;
  description?: unknown;
  mandal?: unknown;
  sourceName?: unknown;
  sourceLink?: unknown;
  officialLink?: unknown;
  verifiedAt?: unknown;
  lastUpdated?: unknown;
  notificationType?: unknown;
  status?: unknown;
  crop?: unknown;
  announced?: unknown;
  eventDate?: unknown;
}

function isRecord(value: unknown): value is ApiRecord {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function stringValue(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function schemeCategory(record: ApiRecord): AgricultureCategory {
  const category = stringValue(record.category)?.toLowerCase() ?? "";
  if (category.includes("tribal")) return "subsidies";
  if (category.includes("insurance")) return "insurance";
  if (category.includes("employment")) return "training";
  if (category.includes("health")) return "schemes";
  return "schemes";
}

function farmerNewsCategory(record: ApiRecord): AgricultureCategory {
  const type = stringValue(record.notificationType)?.toLowerCase();
  if (type === "agriculture") return "advisory";
  if (type === "schemes") return "schemes";
  if (type === "weather") return "advisory";
  const text = `${stringValue(record.title) ?? ""} ${stringValue(record.description) ?? ""}`.toLowerCase();
  if (text.includes("seed") || text.includes("fertili") || text.includes("న") || text.includes("విత్త")) return "inputs";
  if (text.includes("irrig") || text.includes("నీటి") || text.includes("నీటిపారుద")) return "irrigation";
  if (text.includes("soil") || text.includes("నిలం") || text.includes("నేల")) return "soil";
  if (text.includes("insurance") || text.includes("బీమా")) return "insurance";
  if (text.includes("training") || text.includes("శిక్షణ")) return "training";
  if (text.includes("livestock") || text.includes("పశు")) return "livestock";
  if (text.includes("organic") || text.includes("సేంద్రియ")) return "organic";
  if (text.includes("subsid") || text.includes("సబ్సిడ")) return "subsidies";
  return "advisory";
}

function mapScheme(record: ApiRecord): AgricultureRecord | null {
  if (record.status !== "Verified") return null;
  const title = stringValue(record.name);
  if (!title) return null;
  return {
    id: `scheme:${stringValue(record.slug) ?? stringValue(record.id)}`,
    title,
    category: schemeCategory(record),
    status: "Verified",
    source: stringValue(record.sourceName),
    lastVerified: stringValue(record.verifiedAt),
    officialLink: stringValue(record.officialLink) ?? stringValue(record.sourceLink),
  };
}

function mapFarmerNews(record: ApiRecord): AgricultureRecord | null {
  if (record.status !== "Verified") return null;
  const title = stringValue(record.title);
  if (!title) return null;
  return {
    id: `news:${stringValue(record.id)}`,
    title,
    category: farmerNewsCategory(record),
    crop: stringValue(record.crop),
    mandal: stringValue(record.mandal),
    status: "Verified",
    source: stringValue(record.sourceName),
    lastVerified: stringValue(record.verifiedAt),
    officialLink: stringValue(record.officialLink) ?? stringValue(record.sourceLink),
    announced: stringValue(record.announced) ?? stringValue(record.eventDate),
  };
}

async function fetchVerifiedAgricultureRecords(filters: AgricultureFilters): Promise<AgricultureRecord[]> {
  const search = filters.search?.trim() ?? "";
  const crop = filters.crop?.trim() ?? "";
  const schemeSearch = [search, crop].filter(Boolean).join(" ").trim();
  const [schemeResponse, newsResponse] = await Promise.all([
    api.get<{ data?: unknown }>("/schemes", {
      params: {
        ...(schemeSearch ? { search: schemeSearch } : {}),
        category: "Agriculture",
        limit: 100,
      },
    }),
    api.get<{ data?: unknown }>("/news-events", {
      params: {
        ...(search ? { search } : {}),
        category: "farmer",
        limit: 100,
      },
    }),
  ]);

  const schemes = Array.isArray(schemeResponse.data.data)
    ? schemeResponse.data.data.filter(isRecord).map(mapScheme).filter((record): record is AgricultureRecord => record !== null)
    : [];
  const news = Array.isArray(newsResponse.data.data)
    ? newsResponse.data.data.filter(isRecord).map(mapFarmerNews).filter((record): record is AgricultureRecord => record !== null)
    : [];

  return [...schemes, ...news].filter((record) =>
    (!crop || `${record.title} ${record.crop ?? ""}`.toLowerCase().includes(crop.toLowerCase()))
    && (filters.mandal === "all" || !filters.mandal || record.mandal === filters.mandal)
    && (filters.category === "all" || !filters.category || record.category === filters.category),
  );
}

export const agricultureService = {
  async getAll(): Promise<AgricultureRecord[]> {
    return fetchVerifiedAgricultureRecords({});
  },
  async search(filters: AgricultureFilters): Promise<AgricultureRecord[]> {
    return fetchVerifiedAgricultureRecords(filters);
  },
};
