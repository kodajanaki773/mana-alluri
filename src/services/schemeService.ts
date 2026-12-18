import axios from "axios";

export type SchemeCategory =
  | "Agriculture"
  | "Education"
  | "Healthcare"
  | "Tribal Welfare"
  | "Women Welfare"
  | "Pension"
  | "Housing"
  | "Employment and Skill Development"
  | "Health"
  | "Women and Child"
  | "Financial Inclusion"
  | "Entrepreneurship"
  | "Employment"
  | "Social Security"
  | "Rural Development";

export type SchemeBeneficiary =
  | "Farmers"
  | "Students"
  | "Women"
  | "Tribal Communities"
  | "Senior Citizens"
  | "Disabled Persons"
  | "General Public";

export interface SchemeRecord {
  id: string;
  name: string;
  department: string;
  category: SchemeCategory;
  scope: "Central" | "Andhra Pradesh";
  description: string;
  beneficiaries: SchemeBeneficiary[];
  keywords: string[];
  eligibility: string[];
  benefits: string[];
  documents: string[];
  applicationProcess: string[];
  officialLink: string;
  sourceLink: string;
  sourceName: string;
  verifiedAt: string;
  status: "Verified";
}

interface SchemeResponse {
  data: unknown;
  pagination: { pages: number };
}

const baseURL = import.meta.env.VITE_API_BASE_URL?.trim() || "/api";
const api = axios.create({ baseURL, timeout: 15000 });

const categories: SchemeCategory[] = [
  "Agriculture",
  "Education",
  "Healthcare",
  "Tribal Welfare",
  "Women Welfare",
  "Pension",
  "Housing",
  "Employment and Skill Development",
  "Health",
  "Women and Child",
  "Financial Inclusion",
  "Entrepreneurship",
  "Employment",
  "Social Security",
  "Rural Development",
];
const beneficiaryGroups: SchemeBeneficiary[] = [
  "Farmers",
  "Students",
  "Women",
  "Tribal Communities",
  "Senior Citizens",
  "Disabled Persons",
  "General Public",
];

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isSchemeRecord(value: unknown): value is SchemeRecord {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return typeof record.id === "string"
    && typeof record.name === "string"
    && typeof record.department === "string"
    && typeof record.category === "string"
    && categories.includes(record.category as SchemeCategory)
    && (record.scope === "Central" || record.scope === "Andhra Pradesh")
    && typeof record.description === "string"
    && Array.isArray(record.beneficiaries)
    && record.beneficiaries.length > 0
    && record.beneficiaries.every((item) => beneficiaryGroups.includes(item as SchemeBeneficiary))
    && isStringArray(record.keywords)
    && isStringArray(record.eligibility)
    && record.eligibility.length > 0
    && isStringArray(record.benefits)
    && record.benefits.length > 0
    && isStringArray(record.documents)
    && record.documents.length > 0
    && isStringArray(record.applicationProcess)
    && record.applicationProcess.length > 0
    && isHttpsUrl(record.officialLink)
    && isHttpsUrl(record.sourceLink)
    && typeof record.sourceName === "string"
    && typeof record.verifiedAt === "string"
    && record.status === "Verified";
}

function isHttpsUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

async function getMatchingSchemes(
  search: string,
  category: SchemeCategory | "All",
  beneficiary: SchemeBeneficiary | "All",
): Promise<SchemeRecord[]> {
  const schemes: SchemeRecord[] = [];
  let page = 1;
  let pages = 1;

  do {
    const response = await api.get<SchemeResponse>("/schemes", {
      params: {
        search,
        ...(category !== "All" ? { category } : {}),
        ...(beneficiary !== "All" ? { beneficiary } : {}),
        page,
        limit: 100,
      },
    });
    if (!response.data || !Array.isArray(response.data.data)
      || !response.data.pagination
      || !Number.isInteger(response.data.pagination.pages)
      || response.data.pagination.pages < 0
      || !response.data.data.every(isSchemeRecord)) {
      throw new Error("The scheme API returned an invalid response.");
    }
    schemes.push(...response.data.data);
    pages = response.data.pagination.pages;
    page += 1;
  } while (page <= pages);

  return schemes;
}

export const schemeService = {
  getAll: () => getMatchingSchemes("", "All", "All"),
  search: (
    query: string,
    category: SchemeCategory | "All" = "All",
    beneficiary: SchemeBeneficiary | "All" = "All",
  ) => getMatchingSchemes(query, category, beneficiary),
  async getById(id: string): Promise<SchemeRecord> {
    const response = await api.get<SchemeRecord>(`/schemes/${encodeURIComponent(id)}`);
    if (!isSchemeRecord(response.data)) {
      throw new Error("The scheme API returned an invalid record.");
    }
    return response.data;
  },
  errorMessage(error: unknown, fallback: string): string {
    if (axios.isAxiosError<{ error?: string }>(error)) {
      if (error.response?.data?.error) return error.response.data.error;
      if (error.code === "ECONNABORTED") return "The schemes API request timed out. Please try again.";
      if (!error.response) return "The schemes API could not be reached. Check the API server connection and try again.";
      return error.message || fallback;
    }
    return error instanceof Error ? error.message : fallback;
  },
};
