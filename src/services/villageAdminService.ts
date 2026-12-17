import axios from "axios";

export type AdminVillageResource = "villages" | "village-services" | "village-projects" | "village-reports" | "news-events";
export type AdminRecordStatus = "Unverified" | "Verified" | "Rejected" | "Expired";

export interface AdminVillageRecord extends Record<string, unknown> {
  id: string;
  status: AdminRecordStatus;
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
  async list(token: string, resource: AdminVillageResource, status = "All"): Promise<AdminVillageRecord[]> {
    const response = await api.get<{ data?: unknown }>(`/admin/${resource}`, {
      ...auth(token),
      params: status === "All" ? {} : { status },
    });
    if (!Array.isArray(response.data.data) || !response.data.data.every(isAdminRecord)) {
      throw new Error("The administration API returned invalid records.");
    }
    return response.data.data;
  },

  async create(token: string, resource: AdminVillageResource, input: Record<string, unknown>): Promise<void> {
    await api.post(`/admin/${resource}`, input, auth(token));
  },

  async update(token: string, resource: AdminVillageResource, id: string, input: Record<string, unknown>): Promise<void> {
    await api.patch(`/admin/${resource}/${encodeURIComponent(id)}`, input, auth(token));
  },

  async approve(token: string, resource: AdminVillageResource, id: string): Promise<void> {
    await api.post(`/admin/${resource}/${encodeURIComponent(id)}/approve`, {}, auth(token));
  },

  async verifyCoordinates(token: string, id: string): Promise<void> {
    await api.post(`/admin/villages/${encodeURIComponent(id)}/verify-coordinates`, {}, auth(token));
  },

  errorMessage(error: unknown, fallback: string): string {
    if (axios.isAxiosError<{ error?: string }>(error)) {
      return error.response?.data?.error || error.message || fallback;
    }
    return error instanceof Error ? error.message : fallback;
  },
};
