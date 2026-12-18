import type { SportsTravelCategoryId } from "../i18n/sportsTravel";
import { newsEventsService, type NewsEventRecord } from "./newsEventsService";

export interface SportsTravelRecord {
  id: string;
  name: string;
  category: SportsTravelCategoryId;
  mandal?: string;
  address?: string;
  details?: string;
  eventDate?: string;
  source?: string;
  sourceLink?: string;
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

function mapNewsRecord(record: NewsEventRecord, category: SportsTravelCategoryId): SportsTravelRecord {
  const address = [record.venue, record.village, record.mandal].filter(Boolean).join(", ");
  return {
    id: `news-event:${record.id}`,
    name: record.title,
    category,
    ...(record.mandal ? { mandal: record.mandal } : {}),
    ...(address ? { address } : {}),
    ...(record.description ? { details: record.description } : {}),
    ...(record.eventDate ? { eventDate: record.eventDate } : {}),
    ...(record.source ? { source: record.source } : {}),
    ...(record.sourceLink ? { sourceLink: record.sourceLink } : {}),
    ...(record.lastVerified ? { lastVerified: record.lastVerified } : {}),
    ...(record.officialLink ? { officialLink: record.officialLink } : {}),
    status: "Verified",
  };
}

export const sportsTravelService = {
  async getVerifiedRecords(): Promise<SportsTravelRecord[]> {
    const [sportsEvents, notifications] = await Promise.all([
      newsEventsService.searchPage({ category: "sports" }, 1, 100),
      newsEventsService.getNotifications(),
    ]);
    const sports = sportsEvents.data.map((record) => mapNewsRecord(record, "localSports"));
    const travelNotices = notifications
      .filter((record) => record.notificationType === "travel" || record.notificationType === "sports")
      .map((record) => mapNewsRecord(record, record.notificationType === "travel" ? "transport" : "localSports"));
    return [...sports, ...travelNotices];
  },
  searchRecords(records: SportsTravelRecord[], filters: SportsTravelFilters): SportsTravelRecord[] {
    const search = filters.search?.trim().toLowerCase();
    return records.filter((record) =>
      (!search || `${record.name} ${record.category} ${record.address ?? ""} ${record.details ?? ""}`.toLowerCase().includes(search))
      && (filters.category === "all" || !filters.category || record.category === filters.category)
      && (filters.mandal === "all" || !filters.mandal || record.mandal === filters.mandal),
    );
  },
  errorMessage(error: unknown, fallback: string): string {
    return newsEventsService.errorMessage(error, fallback);
  },
};
