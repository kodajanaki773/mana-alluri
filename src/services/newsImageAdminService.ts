import axios from "axios";
import {
  mapNewsImage,
  type NewsApiImage,
  type NewsEventImage,
} from "./newsEventsService";

export interface AdminNewsImageMetadata {
  category: string;
  altText: string;
  caption: string;
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL?.trim() || "/api",
  timeout: 60000,
});

function auth(token: string) {
  return { headers: { Authorization: `Bearer ${token}` } };
}

function requireImage(value: NewsApiImage | null): NewsEventImage {
  const image = mapNewsImage(value);
  if (!image) throw new Error("The image API returned an empty image record.");
  return image;
}

export const newsImageAdminService = {
  async upload(token: string, file: File, metadata: AdminNewsImageMetadata): Promise<NewsEventImage> {
    const form = new FormData();
    form.append("image", file, file.name);
    form.append("category", metadata.category);
    form.append("altText", metadata.altText);
    form.append("caption", metadata.caption);
    const response = await api.post<NewsApiImage>("/news-images", form, auth(token));
    return requireImage(response.data);
  },

  async listForEvent(token: string, eventId: string): Promise<{ images: NewsEventImage[]; featuredImageId: string }> {
    const response = await api.get<{ images?: NewsApiImage[]; featuredImageId?: string }>(
      `/news-images/events/${encodeURIComponent(eventId)}`,
      auth(token),
    );
    if (!Array.isArray(response.data.images) || typeof response.data.featuredImageId !== "string") {
      throw new Error("The image API returned invalid event image data.");
    }
    return {
      images: response.data.images.map(requireImage),
      featuredImageId: response.data.featuredImageId,
    };
  },

  async preview(token: string, imageId: string, width: number): Promise<string> {
    const response = await api.get<Blob>(
      `/news-images/admin/${encodeURIComponent(imageId)}/${width}`,
      { ...auth(token), responseType: "blob" },
    );
    return URL.createObjectURL(response.data);
  },

  async update(token: string, imageId: string, metadata: AdminNewsImageMetadata): Promise<void> {
    await api.patch(`/news-images/${encodeURIComponent(imageId)}`, metadata, auth(token));
  },

  async remove(token: string, imageId: string): Promise<void> {
    await api.delete(`/news-images/${encodeURIComponent(imageId)}`, auth(token));
  },

  errorMessage(error: unknown, fallback: string): string {
    if (axios.isAxiosError<{ error?: string }>(error)) {
      return error.response?.data?.error || error.message || fallback;
    }
    return error instanceof Error ? error.message : fallback;
  },
};
