import axios from "axios";
import type { NewsCategoryId } from "../i18n/newsEvents";

export interface NewsEventRecord {
  id: string;
  title: string;
  category: NewsCategoryId;
  description?: string;
  kind: "News" | "Announcement" | "Notification";
  eventDate?: string;
  mandal?: string;
  village?: string;
  venue?: string;
  organizer?: string;
  source?: string;
  sourceLink?: string;
  officialLink?: string;
  lastVerified?: string;
  latest?: boolean;
  status: "Verified";
}

export interface NewsNotification {
  id: string;
  category: string;
  status: "Verified";
  lastVerified?: string;
  source?: string;
}

export interface NewsEventsFilters {
  search?: string;
  category?: NewsCategoryId | "all";
  date?: string;
  mandal?: string | "all";
  village?: string;
}

interface NewsApiRecord {
  id: string;
  kind: NewsEventRecord["kind"];
  title: string;
  description?: string;
  category: NewsCategoryId;
  notificationType?: string;
  eventDate?: string;
  mandal?: string;
  village?: string;
  venue?: string;
  organizer?: string;
  sourceName: string;
  sourceLink: string;
  officialLink?: string;
  verifiedAt?: string;
  latest?: boolean;
  status: "Verified";
}

interface NewsApiResponse {
  data: NewsApiRecord[];
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL?.trim() || "/api",
  timeout: 15000,
});

function mapEvent(record: NewsApiRecord): NewsEventRecord {
  return {
    id: record.id,
    title: record.title,
    description: record.description,
    kind: record.kind,
    category: record.category,
    eventDate: record.eventDate,
    mandal: record.mandal,
    village: record.village,
    venue: record.venue,
    organizer: record.organizer,
    source: record.sourceName,
    sourceLink: record.sourceLink,
    officialLink: record.officialLink,
    lastVerified: record.verifiedAt,
    latest: record.latest,
    status: record.status,
  };
}

export const newsEventsService = {
  async getVerifiedEvents(): Promise<NewsEventRecord[]> {
    return this.search({});
  },
  async search(filters: NewsEventsFilters): Promise<NewsEventRecord[]> {
    const response = await api.get<NewsApiResponse>("/news-events", {
      params: {
        kind: "events",
        ...(filters.search?.trim() ? { search: filters.search.trim() } : {}),
        ...(filters.category && filters.category !== "all" ? { category: filters.category } : {}),
        ...(filters.date ? { date: filters.date } : {}),
        ...(filters.mandal && filters.mandal !== "all" ? { mandal: filters.mandal } : {}),
        ...(filters.village?.trim() ? { village: filters.village.trim() } : {}),
      },
    });
    return response.data.data.map(mapEvent);
  },
  async getNotifications(): Promise<NewsNotification[]> {
    const response = await api.get<NewsApiResponse>("/news-events", { params: { kind: "notifications" } });
    return response.data.data.map((record) => ({
      id: record.id,
      category: record.notificationType ?? record.category,
      status: record.status,
      lastVerified: record.verifiedAt,
      source: record.sourceName,
    }));
  },
  errorMessage(error: unknown, fallback: string): string {
    if (axios.isAxiosError<{ error?: string }>(error)) {
      return error.response?.data?.error || error.message || fallback;
    }
    return error instanceof Error ? error.message : fallback;
  },
};
