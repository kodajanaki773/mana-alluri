import type { HealthCategoryId } from "../i18n/health";

export interface HealthFacilityRecord {
  id: string;
  name: string;
  category: HealthCategoryId;
  mandal?: string;
  address?: string;
  contact?: string;
  officialLink?: string;
  source?: string;
  lastVerified?: string;
  latitude?: number;
  longitude?: number;
  status: "Verified";
}

export interface HealthFilters {
  search?: string;
  category?: HealthCategoryId | "all";
  mandal?: string | "all";
}

const verifiedFacilities: HealthFacilityRecord[] = [];

export const healthService = {
  async getVerifiedFacilities(): Promise<HealthFacilityRecord[]> {
    return verifiedFacilities;
  },
  async search(filters: HealthFilters): Promise<HealthFacilityRecord[]> {
    const search = filters.search?.trim().toLowerCase();
    return verifiedFacilities.filter((record) =>
      (!search || `${record.name} ${record.category} ${record.address ?? ""}`.toLowerCase().includes(search))
      && (filters.category === "all" || !filters.category || record.category === filters.category)
      && (filters.mandal === "all" || !filters.mandal || record.mandal === filters.mandal),
    );
  },
};
