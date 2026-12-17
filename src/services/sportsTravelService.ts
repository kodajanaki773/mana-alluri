import type { SportsTravelCategoryId } from "../i18n/sportsTravel";

export interface SportsTravelRecord {
  id: string;
  name: string;
  category: SportsTravelCategoryId;
  mandal?: string;
  address?: string;
  source?: string;
  lastVerified?: string;
  officialLink?: string;
  latitude?: number;
  longitude?: number;
  status: "Verified";
}

export interface SportsTravelFilters {
  search?: string;
  category?: SportsTravelCategoryId | "all";
  mandal?: string | "all";
}

const verifiedRecords: SportsTravelRecord[] = [];

export const sportsTravelService = {
  async getVerifiedRecords(): Promise<SportsTravelRecord[]> {
    return verifiedRecords;
  },
  async search(filters: SportsTravelFilters): Promise<SportsTravelRecord[]> {
    const search = filters.search?.trim().toLowerCase();
    return verifiedRecords.filter((record) =>
      (!search || `${record.name} ${record.category} ${record.address ?? ""}`.toLowerCase().includes(search))
      && (filters.category === "all" || !filters.category || record.category === filters.category)
      && (filters.mandal === "all" || !filters.mandal || record.mandal === filters.mandal),
    );
  },
};
