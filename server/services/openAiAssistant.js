import { HttpError } from "../lib/http.js";

const languageNames = {
  te: "Telugu",
  en: "English",
  hi: "Hindi",
};

export function createOpenAiAssistantProvider({
  apiKey,
  model = "gpt-4o-mini",
  fetchImpl = fetch,
  timeoutMs = 20000,
}) {
  return {
    async reply({ messages, language }) {
      if (!apiKey) {
        throw new HttpError(503, "Mitra AI is not configured. Set OPENAI_API_KEY in the server environment.");
      }

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), timeoutMs);

      try {
        const response = await fetchImpl("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model,
            messages: [
              {
                role: "system",
                content: `You are Mitra, a helpful assistant for the Mana Alluri public-help portal. Reply in ${languageNames[language]} only. Be concise and kind. You do not have live internet access or verified live district records. Never claim current weather, alerts, bus schedules, scheme rules, or official status unless that information is present in the conversation. For current or official information, say it must be confirmed from the relevant official source. Do not invent contacts, eligibility decisions, or government actions.`,
              },
              ...messages,
            ],
            temperature: 0.3,
            max_tokens: 700,
          }),
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new HttpError(
            response.status === 429 ? 503 : 502,
            "Mitra AI is temporarily unavailable. Please try again.",
          );
        }

        let payload;
        try {
          payload = await response.json();
        } catch {
          throw new HttpError(502, "Mitra AI returned an unreadable response.");
        }
        const reply = payload?.choices?.[0]?.message?.content;
        if (typeof reply !== "string" || !reply.trim()) {
          throw new HttpError(502, "Mitra AI returned an empty response.");
        }

        return reply.trim();
      } catch (error) {
        if (error instanceof HttpError) throw error;
        if (controller.signal.aborted) {
          throw new HttpError(504, "Mitra AI took too long to respond. Please try again.");
        }
        throw new HttpError(502, "Mitra AI could not be reached. Check the server connection and try again.");
      } finally {
        clearTimeout(timeout);
      }
    },
  };
}
