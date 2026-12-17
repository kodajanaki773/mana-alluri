export type CommunityCategory =
  | "groups"
  | "schemes"
  | "skills"
  | "entrepreneurship"
  | "jobs"
  | "scholarships"
  | "learning"
  | "exams"
  | "fairs"
  | "senior"
  | "disability";

export interface CommunitySupportRecord {
  id: string;
  title: string;
  category: CommunityCategory;
  mandal?: string;
  status: "Verified" | "Unverified";
  officialLink?: string;
  source?: string;
  lastUpdated?: string;
}

export interface CommunitySupportFilters {
  search?: string;
  category?: CommunityCategory | "all";
  mandal?: string | "all";
}

const records: CommunitySupportRecord[] = [];

export const communitySupportService = {
  async getAll(): Promise<CommunitySupportRecord[]> {
    return records;
  },
  async search(filters: CommunitySupportFilters): Promise<CommunitySupportRecord[]> {
    return records.filter((record) =>
      (!filters.search || `${record.title} ${record.category}`.toLowerCase().includes(filters.search.toLowerCase()))
      && (filters.category === "all" || !filters.category || record.category === filters.category)
      && (filters.mandal === "all" || !filters.mandal || record.mandal === filters.mandal),
    );
  },
};
