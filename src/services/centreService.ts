import axios from "axios";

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
  address?: string;
  contact?: string;
  category?: "Secretariat" | "CSC" | "Bank" | "Post Office" | "Hospital" | "School" | "Agriculture" | "Assistance" | "Other";
  hours?: string;
  coordinates?: CentreCoordinates;
  sourceLink: string;
  verifiedAt?: string;
  lastUpdated: string;
}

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

export const centreService = {
  async getVerifiedCentres(options: { district?: string } = {}): Promise<CentreRecord[]> {
    const centres: CentreRecord[] = [];
    let page = 1;
    let pages = 1;
    do {
      const response = await api.get<{
        data?: CentreRecord[];
        pagination?: { pages?: number };
      }>("/centres", {
        params: {
          page,
          limit: 100,
          ...(options.district ? { district: options.district } : {}),
        },
      });
      if (!Array.isArray(response.data.data)) {
        throw new Error("The centre API returned an invalid response.");
      }
      centres.push(...response.data.data.filter((centre) =>
        centre.status === "Verified" &&
        isHttpSource(centre.sourceLink) &&
        isVerifiedDate(centre.verifiedAt) &&
        isVerifiedDate(centre.lastUpdated),
      ));
      pages = Math.max(1, response.data.pagination?.pages ?? 1);
      page += 1;
    } while (page <= pages);

    return centres;
  },
};
