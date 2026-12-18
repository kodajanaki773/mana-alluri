import axios from "axios";

export interface PublicResource {
  id: string;
  title: string;
  description: string;
  category: string;
  sourceUrl?: string;
  lastVerified?: string;
}

const resourceEndpoints = [
  "courses",
  "centres",
  "government-programmes",
  "jobs",
  "apprenticeships",
  "villages",
  "village-services",
  "village-projects",
  "village-reports",
  "news-events",
  "schemes",
] as const;

type ResourceEndpoint = typeof resourceEndpoints[number];
type ApiRecord = Record<string, unknown> & { id: string };
type ApiListResponse = { data: unknown; pagination?: { pages?: number } };

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL?.trim() || "/api",
  timeout: 15000,
});

function isRecord(value: unknown): value is ApiRecord {
  return value !== null
    && typeof value === "object"
    && "id" in value
    && typeof value.id === "string";
}

function stringValue(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function recordTitle(endpoint: ResourceEndpoint, record: ApiRecord): string {
  if (endpoint === "apprenticeships") {
    const title = [stringValue(record.company), stringValue(record.trade)].filter(Boolean).join(" — ");
    if (title) return title;
  }
  const title = stringValue(record.title)
    ?? stringValue(record.name)
    ?? stringValue(record.company)
    ?? stringValue(record.trade);
  if (!title) throw new Error(`The ${endpoint} service returned a record without a title.`);
  return title;
}

function recordDescription(record: ApiRecord): string {
  const value = [
    stringValue(record.description),
    stringValue(record.details),
    stringValue(record.address),
    stringValue(record.location),
    stringValue(record.department),
    stringValue(record.employer),
  ].find(Boolean);
  return value ?? "Verified information is available from the listed source.";
}

function isHttpUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

function mapResource(endpoint: ResourceEndpoint, record: ApiRecord): PublicResource {
  const category = stringValue(record.category) ?? endpoint.replace(/-/g, " ");
  const sourceUrl = isHttpUrl(record.officialLink)
    ? record.officialLink
    : isHttpUrl(record.sourceLink)
      ? record.sourceLink
      : undefined;

  return {
    id: `${endpoint}:${record.id}`,
    title: recordTitle(endpoint, record),
    description: recordDescription(record),
    category,
    sourceUrl,
    lastVerified: stringValue(record.verifiedAt) ?? stringValue(record.lastUpdated),
  };
}

async function fetchEndpoint(endpoint: ResourceEndpoint, search?: string): Promise<PublicResource[]> {
  const response = await api.get<ApiListResponse>(`/${endpoint}`, {
    params: { page: 1, limit: 100, ...(search ? { search } : {}) },
  });
  if (!Array.isArray(response.data.data)) {
    throw new Error(`The ${endpoint} service returned an invalid response.`);
  }
  return response.data.data
    .filter(isRecord)
    .map((record) => mapResource(endpoint, record));
}

function splitResourceId(value: string): { endpoint: ResourceEndpoint; id: string } {
  const separator = value.indexOf(":");
  const endpoint = value.slice(0, separator);
  const id = value.slice(separator + 1);
  if (separator <= 0 || !id || !resourceEndpoints.includes(endpoint as ResourceEndpoint)) {
    throw new Error("A saved resource identifier is invalid.");
  }
  return { endpoint: endpoint as ResourceEndpoint, id };
}

export const resourceService = {
  async getAll(): Promise<PublicResource[]> {
    const records = await Promise.all(resourceEndpoints.map((endpoint) => fetchEndpoint(endpoint)));
    return records.flat();
  },
  async getByCategory(category: string): Promise<PublicResource[]> {
    const resources = await this.getAll();
    return resources.filter((resource) => resource.category === category);
  },
  async search(query: string): Promise<PublicResource[]> {
    const search = query.trim();
    const records = await Promise.all(resourceEndpoints.map((endpoint) => fetchEndpoint(endpoint, search)));
    return records.flat();
  },
  async getByIds(ids: string[]): Promise<{ resources: PublicResource[]; unavailableCount: number }> {
    const results = await Promise.all(ids.map(async (value): Promise<{ resource: PublicResource } | { unavailable: true }> => {
      const { endpoint, id } = splitResourceId(value);
      try {
        const response = await api.get<unknown>(`/${endpoint}/${encodeURIComponent(id)}`);
        if (!isRecord(response.data)) {
          throw new Error(`The ${endpoint} service returned an invalid record.`);
        }
        return { resource: mapResource(endpoint, response.data) };
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 404) {
          return { unavailable: true };
        }
        throw error;
      }
    }));
    return {
      resources: results.flatMap((result) => "resource" in result ? [result.resource] : []),
      unavailableCount: results.filter((result) => "unavailable" in result).length,
    };
  },
};
