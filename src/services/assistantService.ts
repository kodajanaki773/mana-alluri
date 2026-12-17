import axios from "axios";
import type { Language } from "../i18n";

export type AssistantMessage = {
  role: "user" | "assistant";
  content: string;
};

export class AssistantServiceError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
    this.name = "AssistantServiceError";
  }
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL?.trim() || "/api",
  timeout: 25000,
});

export const assistantService = {
  async reply(language: Language, messages: AssistantMessage[]): Promise<string> {
    try {
      const response = await api.post<{ reply?: unknown }>("/assistant/chat", { language, messages });
      if (typeof response.data.reply !== "string" || !response.data.reply.trim()) {
        throw new AssistantServiceError("Mitra returned an invalid response.");
      }
      return response.data.reply.trim();
    } catch (error) {
      if (error instanceof AssistantServiceError) throw error;
      if (axios.isAxiosError<{ error?: string }>(error)) {
        throw new AssistantServiceError(
          error.response?.data?.error || error.message || "Mitra could not be reached.",
          error.response?.status,
        );
      }
      throw error;
    }
  },
};
