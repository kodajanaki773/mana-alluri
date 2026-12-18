import express from "express";
import cors from "cors";
import helmet from "helmet";
import { HttpError } from "./lib/http.js";
import authRoutes from "./routes/auth.js";
import publicRoutes from "./routes/public.js";
import adminRoutes from "./routes/admin.js";
import { createWeatherRouter } from "./routes/weather.js";
import schemeRoutes from "./routes/schemes.js";
import grievanceRoutes from "./routes/grievances.js";
import villageRoutes from "./routes/villages.js";
import mandalRoutes from "./routes/mandals.js";
import newsImageRoutes from "./routes/newsImages.js";
import assistantRoutes from "./routes/assistant.js";
import { createOpenAiAssistantProvider } from "./services/openAiAssistant.js";
import { createLiveUpdateHub } from "./services/liveUpdates.js";

export function createApp(config, { weatherProvider, reverseGeocoder, assistantProvider } = {}) {
  const app = express();
  const liveUpdates = createLiveUpdateHub();
  const allowedOrigins = new Set(
    (Array.isArray(config.corsOrigin) ? config.corsOrigin : [String(config.corsOrigin ?? "")])
      .flatMap((origin) => String(origin).split(","))
      .map((origin) => origin.trim())
      .filter(Boolean),
  );
  app.locals.config = config;
  app.locals.assistantProvider = assistantProvider ?? createOpenAiAssistantProvider({
    apiKey: config.openAiApiKey,
    model: config.openAiModel,
  });
  app.disable("x-powered-by");
  app.use(helmet());
  app.use(cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) return callback(null, true);
      callback(new HttpError(403, "This origin is not allowed."));
    },
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }));
  app.use(express.json({ limit: "256kb" }));

  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.get("/api/events", (req, res) => {
    res.status(200).set({
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    });
    res.flushHeaders();
    res.write("event: connected\ndata: {}\n\n");
    const unsubscribe = liveUpdates.subscribe(res);
    const heartbeat = setInterval(() => {
      if (!res.destroyed && !res.writableEnded) res.write(": keep-alive\n\n");
    }, 25_000);
    heartbeat.unref();
    res.on("close", () => {
      clearInterval(heartbeat);
      unsubscribe();
    });
  });
  app.use((req, res, next) => {
    const updatesRecords = ["POST", "PATCH", "DELETE"].includes(req.method)
      && ["/api/admin", "/api/grievances", "/api/news-images"].some((prefix) =>
        req.path === prefix || req.path.startsWith(`${prefix}/`));
    if (updatesRecords) {
      res.once("finish", () => {
        if (res.statusCode < 400) liveUpdates.publish();
      });
    }
    next();
  });
  app.use("/api/weather", createWeatherRouter(weatherProvider, undefined, reverseGeocoder));
  app.use("/api/assistant", assistantRoutes);
  app.use("/api/schemes", schemeRoutes);
  app.use("/api/grievances", grievanceRoutes);
  app.use("/api/mandals", mandalRoutes);
  app.use("/api/villages", villageRoutes);
  app.use("/api/news-images", newsImageRoutes);
  app.use("/api/auth", authRoutes);
  app.use("/api", publicRoutes);
  app.use("/api/admin", adminRoutes);
  app.use((_req, _res, next) => next(new HttpError(404, "The requested resource was not found.")));
  app.use((error, _req, res, _next) => {
    if (error?.code === 11000) return res.status(409).json({ error: "A record with that unique value already exists." });
    if (typeof error?.code === "string" && error.code.startsWith("LIMIT_")) {
      return res.status(413).json({ error: "The uploaded file exceeds the allowed size or count." });
    }
    if (error?.name === "ValidationError" || error?.name === "CastError" || error?.name === "StrictModeError") {
      return res.status(400).json({ error: error.message });
    }
    const status = Number.isInteger(error?.status) ? error.status : 500;
    if (status >= 500) console.error("API request failed:", error);
    const message = status === 503 ? error.message : status >= 500 ? "The request could not be completed." : error.message;
    return res.status(status).json({ error: message });
  });
  return app;
}
