import axios from "axios";

export type SchemeCategory =
  | "Agriculture"
  | "Health"
  | "Housing"
  | "Women and Child"
  | "Financial Inclusion"
  | "Entrepreneurship"
  | "Pension"
  | "Education"
  | "Employment"
  | "Social Security"
  | "Rural Development";

export interface SchemeRecord {
  id: string;
  name: string;
  department: string;
  category: SchemeCategory;
  scope: "Central" | "Andhra Pradesh";
  description: string;
  eligibility: string[];
  benefits: string[];
  documents: string[];
  applicationProcess: string[];
  officialLink: string;
  sourceLink: string;
  verifiedAt: string;
  status: "Verified";
}

interface SchemeResponse {
  data: SchemeRecord[];
  pagination?: { pages?: number };
}

const baseURL = import.meta.env.VITE_API_BASE_URL?.trim() || "/api";
const api = axios.create({ baseURL, timeout: 15000 });

async function getMatchingSchemes(search: string, category: SchemeCategory | "All"): Promise<SchemeRecord[]> {
  const schemes: SchemeRecord[] = [];
  let page = 1;
  let pages = 1;

  do {
    const response = await api.get<SchemeResponse>("/schemes", {
      params: {
        search,
        ...(category !== "All" ? { category } : {}),
        page,
        limit: 100,
      },
    });
    if (!Array.isArray(response.data.data)) {
      throw new Error("The scheme API returned an invalid response.");
    }
    schemes.push(...response.data.data);
    pages = Math.max(1, response.data.pagination?.pages ?? 1);
    page += 1;
  } while (page <= pages);

  return schemes;
}

export const schemeService = {
  getAll: () => getMatchingSchemes("", "All"),
  search: (query: string, category: SchemeCategory | "All" = "All") =>
    getMatchingSchemes(query, category),
  async getById(id: string): Promise<SchemeRecord> {
    const response = await api.get<SchemeRecord>(`/schemes/${encodeURIComponent(id)}`);
    return response.data;
  },
};
