import axios from "axios";

export type GrievanceStatus = "Submitted" | "Under Review" | "Assigned" | "In Progress" | "Resolved" | "Rejected";

export interface GrievanceSubmission {
  reporterName?: string;
  category: string;
  title: string;
  district?: string;
  mandal: string;
  gramPanchayat?: string;
  village: string;
  description: string;
  contact?: string;
  images?: File[];
}

export interface GrievanceHistoryItem {
  status: GrievanceStatus;
  message: string;
  createdAt: string;
  updatedByEmail?: string;
}

export interface PublicGrievance {
  reference: string;
  category: string;
  title: string;
  district?: string;
  mandal: string;
  gramPanchayat?: string;
  village: string;
  description: string;
  status: GrievanceStatus;
  submittedAt: string;
  department?: string;
  assignedOfficer?: string;
  statusHistory: GrievanceHistoryItem[];
}

export interface AdminGrievance extends Omit<PublicGrievance, "submittedAt"> {
  id: string;
  contact: string;
  reporterName?: string;
  createdAt: string;
  attachments: { id: string; fileName: string; contentType: string; size: number }[];
}

export type AdminAccountRole = "admin" | "editor" | "reviewer";

export interface AdminAccount {
  id: string;
  email: string;
  role: AdminAccountRole;
  active: boolean;
  createdAt: string;
}

interface LoginResponse {
  token: string;
  user: { id: string; email: string; role: "admin" | "editor" | "reviewer" };
}

interface CurrentUserResponse {
  user: { id: string; email: string; role: "admin" | "editor" | "reviewer" };
}

interface ListResponse {
  data: AdminGrievance[];
  pagination: { page: number; limit: number; total: number; pages: number };
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL?.trim() || "/api",
  timeout: 15000,
});

export function getGrievanceError(error: unknown, fallback: string): string {
  if (axios.isAxiosError<{ error?: string }>(error)) {
    return error.response?.data?.error || error.message || fallback;
  }
  return error instanceof Error ? error.message : fallback;
}

function isApiUnavailable(error: unknown): boolean {
  return axios.isAxiosError(error) && (!error.response || error.response.status >= 500);
}

export const grievanceService = {
  isApiUnavailable,
  async submit(input: GrievanceSubmission) {
    const { images = [], ...fields } = input;
    const body = images.length
      ? (() => {
          const form = new FormData();
          for (const [key, value] of Object.entries(fields)) {
            if (value !== undefined) form.append(key, value);
          }
          images.forEach((image) => form.append("images", image));
          return form;
        })()
      : fields;
    const response = await api.post<{ reference: string; submittedAt: string }>("/grievances", body);
    return response.data;
  },
  async track(reference: string): Promise<PublicGrievance> {
    const response = await api.get<PublicGrievance>(`/grievances/${encodeURIComponent(reference)}`);
    return response.data;
  },
  async login(email: string, password: string): Promise<LoginResponse> {
    const response = await api.post<LoginResponse>("/auth/login", { email, password });
    return response.data;
  },
  async getCurrentUser(token: string): Promise<CurrentUserResponse["user"]> {
    const response = await api.get<CurrentUserResponse>("/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data.user;
  },
  async logout(token: string): Promise<void> {
    await api.post("/auth/logout", {}, {
      headers: { Authorization: `Bearer ${token}` },
    });
  },
  async getAdminGrievances(
    token: string,
    filters: { status?: GrievanceStatus | "All"; search?: string; page?: number } = {},
  ): Promise<ListResponse> {
    const response = await api.get<ListResponse>("/admin/grievances", {
      headers: { Authorization: `Bearer ${token}` },
      params: {
        ...(filters.status && filters.status !== "All" ? { status: filters.status } : {}),
        ...(filters.search?.trim() ? { search: filters.search.trim() } : {}),
        page: filters.page ?? 1,
        limit: 100,
      },
    });
    return response.data;
  },
  async updateAdminGrievance(
    token: string,
    id: string,
    status: GrievanceStatus,
    message: string,
    assignment: { department?: string; assignedOfficer?: string } = {},
  ): Promise<AdminGrievance> {
    const response = await api.patch<AdminGrievance>(`/admin/grievances/${encodeURIComponent(id)}`, { status, message, ...assignment }, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },
  async downloadAttachment(token: string, grievanceId: string, attachmentId: string): Promise<Blob> {
    const response = await api.get(
      `/admin/grievances/${encodeURIComponent(grievanceId)}/attachments/${encodeURIComponent(attachmentId)}`,
      { headers: { Authorization: `Bearer ${token}` }, responseType: "blob" },
    );
    return response.data as Blob;
  },
};

export const adminAccountService = {
  async list(token: string): Promise<AdminAccount[]> {
    const response = await api.get<{ data: AdminAccount[] }>("/admin/accounts", {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data.data;
  },
  async create(token: string, input: { email: string; password: string; role: AdminAccountRole }): Promise<AdminAccount> {
    const response = await api.post<AdminAccount>("/admin/accounts", input, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },
  async update(token: string, id: string, input: { role: AdminAccountRole; active: boolean }): Promise<AdminAccount> {
    const response = await api.patch<AdminAccount>(`/admin/accounts/${encodeURIComponent(id)}`, input, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },
};
