import axios from "axios";

export type AdminVillageResource = "villages" | "village-services" | "village-projects" | "village-reports" | "news-events" | "schemes" | "centres";
export type AdminRecordStatus = "Unverified" | "Verified" | "Rejected" | "Expired";

export interface AdminVillageRecord extends Record<string, unknown> {
  id: string;
  status: AdminRecordStatus;
}

export interface AdminVillagePage {
  records: AdminVillageRecord[];
  page: number;
  pages: number;
  total: number;
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL?.trim() || "/api",
  timeout: 15000,
});

function isAdminRecord(value: unknown): value is AdminVillageRecord {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return typeof record.id === "string"
    && ["Unverified", "Verified", "Rejected", "Expired"].includes(String(record.status));
}

function auth(token: string) {
  return { headers: { Authorization: `Bearer ${token}` } };
}

export const villageAdminService = {
  async list(token: string, resource: AdminVillageResource, status = "All", page = 1): Promise<AdminVillagePage> {
    const response = await api.get<{
      data?: unknown;
      pagination?: { page?: unknown; pages?: unknown; total?: unknown };
    }>(`/admin/${resource}`, {
      ...auth(token),
      params: { page, limit: 100, ...(status === "All" ? {} : { status }) },
    });
    if (!Array.isArray(response.data.data) || !response.data.data.every(isAdminRecord)) {
      throw new Error("The administration API returned invalid records.");
    }
    const pagination = response.data.pagination;
    if (!pagination
      || typeof pagination.page !== "number" || !Number.isInteger(pagination.page)
      || typeof pagination.pages !== "number" || !Number.isInteger(pagination.pages)
      || typeof pagination.total !== "number" || !Number.isInteger(pagination.total)) {
      throw new Error("The administration API returned invalid pagination data.");
    }
    return {
      records: response.data.data,
      page: pagination.page,
      pages: pagination.pages,
      total: pagination.total,
    };
  },

  async listAll(token: string, resource: AdminVillageResource, status = "All"): Promise<AdminVillageRecord[]> {
    const firstPage = await this.list(token, resource, status, 1);
    const records = [...firstPage.records];
    for (let page = 2; page <= firstPage.pages; page += 1) {
      const nextPage = await this.list(token, resource, status, page);
      records.push(...nextPage.records);
    }
    return records;
  },

  async create(token: string, resource: AdminVillageResource, input: Record<string, unknown>): Promise<void> {
    await api.post(`/admin/${resource}`, input, auth(token));
  },

  async update(token: string, resource: AdminVillageResource, id: string, input: Record<string, unknown>): Promise<void> {
    await api.patch(`/admin/${resource}/${encodeURIComponent(id)}`, input, auth(token));
  },

  async remove(token: string, resource: AdminVillageResource, id: string): Promise<void> {
    await api.delete(`/admin/${resource}/${encodeURIComponent(id)}`, auth(token));
  },

  async approve(token: string, resource: AdminVillageResource, id: string): Promise<void> {
    await api.post(`/admin/${resource}/${encodeURIComponent(id)}/approve`, {}, auth(token));
  },

  async verifyCoordinates(token: string, resource: "villages" | "centres", id: string): Promise<void> {
    await api.post(`/admin/${resource}/${encodeURIComponent(id)}/verify-coordinates`, {}, auth(token));
  },

  errorMessage(error: unknown, fallback: string): string {
    if (axios.isAxiosError<{ error?: string }>(error)) {
      return error.response?.data?.error || error.message || fallback;
    }
    return error instanceof Error ? error.message : fallback;
  },
};
