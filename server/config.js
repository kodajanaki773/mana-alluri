import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";

const required = ["MONGODB_URI", "JWT_SECRET"];
const serverDirectory = path.dirname(fileURLToPath(import.meta.url));

export function getConfig() {
  const missing = required.filter((key) => !process.env[key]?.trim());
  if (missing.length) {
    throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
  }

  if (process.env.JWT_SECRET.trim().length < 32) {
    throw new Error("JWT_SECRET must be at least 32 characters.");
  }

  const port = Number.parseInt(process.env.PORT ?? "3001", 10);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("PORT must be a valid TCP port.");

  return {
    mongodbUri: process.env.MONGODB_URI.trim(),
    jwtSecret: process.env.JWT_SECRET.trim(),
    port,
    corsOrigin: process.env.CORS_ORIGIN?.trim() || "http://localhost:5173",
    tokenTtl: process.env.JWT_TTL?.trim() || "15m",
    enableLinkChecks: process.env.ENABLE_LINK_CHECKS === "true",
    openAiApiKey: process.env.OPENAI_API_KEY?.trim() || "",
    openAiModel: process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini",
    newsImageStorageDir: process.env.NEWS_IMAGE_STORAGE_DIR?.trim()
      ? path.resolve(process.env.NEWS_IMAGE_STORAGE_DIR.trim())
      : path.join(serverDirectory, "storage", "news-images"),
  };
}
