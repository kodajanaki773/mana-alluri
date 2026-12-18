import axios from "axios";
import type { NewsCategoryId } from "../i18n/newsEvents";

export interface NewsImageVariant {
  width: number;
  height: number;
  size: number;
  url: string;
}

export interface NewsEventImage {
  id: string;
  category: NewsCategoryId;
  altText: string;
  caption?: string;
  variants: NewsImageVariant[];
}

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
  department?: string;
  district?: string;
  notificationType?: string;
  source?: string;
  sourceLink?: string;
  officialLink?: string;
  lastVerified?: string;
  latest?: boolean;
  publishedAt?: string;
  origin?: "officialDistrict";
  featuredImage: NewsEventImage | null;
  images: NewsEventImage[];
  status: "Verified";
}

export type NewsNotification = NewsEventRecord;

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
  department?: string;
  district?: string;
  sourceName: string;
  sourceLink: string;
  officialLink?: string;
  verifiedAt?: string;
  origin?: "officialDistrict";
  latest?: boolean;
  featuredImage?: NewsApiImage | null;
  images?: NewsApiImage[];
  status: "Verified";
}

export interface NewsApiImage {
  id: string;
  category: NewsCategoryId;
  altText: string;
  caption?: string;
  variants: Array<{
    width: number;
    height: number;
    size: number;
    url: string;
  }>;
}

interface NewsApiResponse {
  data: NewsApiRecord[];
  pagination?: {
    page: number;
    pages: number;
    total: number;
  };
}

interface OfficialNewsApiResponse {
  data: NewsApiRecord[];
  lastUpdated: string;
  sourceName: string;
  sourceLink: string;
  stale: boolean;
  refreshError?: string;
}

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim() || "/api";
const api = axios.create({
  baseURL: apiBaseUrl,
  timeout: 15000,
});

export function mapNewsImage(image: NewsApiImage | null | undefined): NewsEventImage | null {
  if (!image) return null;
  if (!image.id || !image.altText || !Array.isArray(image.variants) || !image.variants.length) {
    throw new Error("The news API returned invalid image metadata.");
  }
  const mediaBase = new URL(apiBaseUrl, window.location.origin);
  return {
    id: image.id,
    category: image.category,
    altText: image.altText,
    ...(image.caption ? { caption: image.caption } : {}),
    variants: image.variants.map((variant) => {
      if (!Number.isInteger(variant.width) || !Number.isInteger(variant.height) || !variant.url) {
        throw new Error("The news API returned an invalid image variant.");
      }
      return {
        width: variant.width,
        height: variant.height,
        size: variant.size,
        url: new URL(variant.url, mediaBase).toString(),
      };
    }),
  };
}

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
    department: record.department,
    district: record.district,
    notificationType: record.notificationType,
    source: record.sourceName,
    sourceLink: record.sourceLink,
    officialLink: record.officialLink,
    lastVerified: record.verifiedAt,
    publishedAt: record.verifiedAt,
    origin: record.origin,
    latest: record.latest,
    featuredImage: mapNewsImage(record.featuredImage),
    images: (record.images ?? []).map((image) => {
      const mapped = mapNewsImage(image);
      if (!mapped) throw new Error("The news API returned an invalid image.");
      return mapped;
    }),
    status: record.status,
  };
}

export const newsEventsService = {
  async getVerifiedEvents(): Promise<NewsEventRecord[]> {
    return this.searchPage({}, 1, 100).then((result) => result.data);
  },
  async search(filters: NewsEventsFilters): Promise<NewsEventRecord[]> {
    const result = await this.searchPage(filters, 1, 100);
    return result.data;
  },
  async searchPage(filters: NewsEventsFilters, page = 1, limit = 12): Promise<{
    data: NewsEventRecord[];
    pagination: { page: number; pages: number; total: number };
  }> {
    const response = await api.get<NewsApiResponse>("/news-events", {
      params: {
        kind: "events",
        page,
        limit,
        ...(filters.search?.trim() ? { search: filters.search.trim() } : {}),
        ...(filters.category && filters.category !== "all" ? { category: filters.category } : {}),
        ...(filters.date ? { date: filters.date } : {}),
        ...(filters.mandal && filters.mandal !== "all" ? { mandal: filters.mandal } : {}),
        ...(filters.village?.trim() ? { village: filters.village.trim() } : {}),
      },
    });
    const pagination = response.data.pagination;
    if (!pagination
      || !Number.isInteger(pagination.page)
      || !Number.isInteger(pagination.pages)
      || !Number.isInteger(pagination.total)) {
      throw new Error("The news API returned invalid pagination data.");
    }
    return { data: response.data.data.map(mapEvent), pagination };
  },
  async getEvent(id: string): Promise<NewsEventRecord> {
    const response = await api.get<NewsApiRecord>(`/news-events/${encodeURIComponent(id)}`);
    return mapEvent(response.data);
  },
  async getNotifications(): Promise<NewsNotification[]> {
    const response = await api.get<NewsApiResponse>("/news-events", {
      params: { kind: "notifications", limit: 100 },
    });
    return response.data.data.map(mapEvent);
  },
  async getOfficialUpdates(): Promise<{
    data: NewsEventRecord[];
    lastUpdated: string;
    stale: boolean;
    refreshError?: string;
  }> {
    const response = await api.get<OfficialNewsApiResponse>("/news-events/official-live");
    const feed = response.data;
    if (!Array.isArray(feed.data)
      || typeof feed.lastUpdated !== "string"
      || Number.isNaN(Date.parse(feed.lastUpdated))
      || typeof feed.sourceName !== "string"
      || typeof feed.sourceLink !== "string"
      || typeof feed.stale !== "boolean") {
      throw new Error("The official district news feed returned invalid data.");
    }
    return {
      data: feed.data.map(mapEvent),
      lastUpdated: feed.lastUpdated,
      stale: feed.stale,
      ...(feed.refreshError ? { refreshError: feed.refreshError } : {}),
    };
  },
  errorMessage(error: unknown, fallback: string): string {
    if (axios.isAxiosError<{ error?: string }>(error)) {
      return error.response?.data?.error || error.message || fallback;
    }
    return error instanceof Error ? error.message : fallback;
  },
};
