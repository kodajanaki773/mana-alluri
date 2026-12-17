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

const verifiedRecords: AgricultureRecord[] = [];

export const agricultureService = {
  async getAll(): Promise<AgricultureRecord[]> {
    return verifiedRecords;
  },
  async search(filters: AgricultureFilters): Promise<AgricultureRecord[]> {
    const search = filters.search?.trim().toLowerCase();
    const crop = filters.crop?.trim().toLowerCase();
    return verifiedRecords.filter((record) =>
      (!search || `${record.title} ${record.category}`.toLowerCase().includes(search))
      && (!crop || record.crop?.toLowerCase().includes(crop))
      && (filters.mandal === "all" || !filters.mandal || record.mandal === filters.mandal)
      && (filters.category === "all" || !filters.category || record.category === filters.category),
    );
  },
};
