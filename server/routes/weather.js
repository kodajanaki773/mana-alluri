import { Router } from "express";
import rateLimit from "express-rate-limit";
import { asyncHandler, HttpError } from "../lib/http.js";
import { Village, WeatherCache } from "../models/index.js";
import { createOpenMeteoProvider } from "../services/openMeteo.js";
import { createReverseGeocoder } from "../services/reverseGeocode.js";

const requestLimit = rateLimit({
  windowMs: 60 * 1000,
  limit: 60,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many weather requests. Try again shortly." },
});

function parseCoordinate(value, minimum, maximum, name) {
  if (typeof value !== "string" || value.trim() === "") {
    throw new HttpError(400, `A valid ${name} is required.`);
  }
  const coordinate = Number(value);
  if (!Number.isFinite(coordinate) || coordinate < minimum || coordinate > maximum) {
    throw new HttpError(400, `A valid ${name} is required.`);
  }
  return coordinate;
}

export function createWeatherRouter(
  provider = createOpenMeteoProvider(),
  cacheModel = WeatherCache,
  reverseGeocode = createReverseGeocoder(),
) {
  const router = Router();
  router.use(requestLimit);

  async function getCachedForecast(latitude, longitude, forceRefresh = false) {
    const key = `${latitude.toFixed(4)}:${longitude.toFixed(4)}`;
    if (!forceRefresh && cacheModel?.db?.readyState === 1) {
      const cached = await cacheModel.findOne({ key, expiresAt: { $gt: new Date() } }).lean();
      if (cached?.forecast) return cached.forecast;
    }

    const forecast = await provider.getForecast(latitude, longitude, { forceRefresh });
    if (cacheModel?.db?.readyState === 1) {
      const fetchedAt = new Date(forecast.fetchedAt);
      await cacheModel.findOneAndUpdate(
        { key },
        {
          key,
          latitude,
          longitude,
          forecast,
          fetchedAt,
          expiresAt: new Date(fetchedAt.getTime() + 15 * 60 * 1000),
        },
        { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
      );
    }
    return forecast;
  }

  async function sendForecast(req, res, { allowVillage = false, forceRefresh = false } = {}) {
    let latitude;
    let longitude;
    let location;
    if (allowVillage && typeof req.query.villageId === "string" && req.query.villageId.trim()) {
      const villageId = req.query.villageId.trim();
      if (!/^[a-f\d]{24}$/i.test(villageId)) throw new HttpError(400, "A valid village is required.");
      const village = await Village.findOne({
        _id: villageId,
        status: "Verified",
        "coordinates.status": "Verified",
        "coordinates.verifiedAt": { $exists: true, $ne: null },
      }).lean();
      if (!village?.coordinates?.verifiedAt) throw new HttpError(404, "Verified village coordinates are unavailable.");
      latitude = village.coordinates.latitude;
      longitude = village.coordinates.longitude;
      location = {
        name: village.name,
        mandal: village.mandal,
        district: village.district,
        state: village.state,
        pinCode: village.pinCode ?? null,
      };
    } else {
      latitude = parseCoordinate(req.query.latitude, -90, 90, "latitude");
      longitude = parseCoordinate(req.query.longitude, -180, 180, "longitude");
    }
    const forecast = await getCachedForecast(latitude, longitude, forceRefresh);
    res.json({
      source: "Open-Meteo",
      sourceUrl: "https://open-meteo.com/en/docs",
      licenceUrl: "https://open-meteo.com/en/terms",
      ...(location ? { location } : {}),
      ...forecast,
    });
  }

  router.get("/locations", asyncHandler(async (req, res) => {
    const query = typeof req.query.q === "string" ? req.query.q.trim() : "";
    if (query.length < 2 || query.length > 100) {
      throw new HttpError(400, "Search with 2 to 100 characters.");
    }
    const language = typeof req.query.language === "string" ? req.query.language : "en";
    if (!["en", "te", "hi"].includes(language)) {
      throw new HttpError(400, "Choose a supported location-search language.");
    }
    const locations = await provider.searchLocations(query, language);
    res.json({
      source: "Open-Meteo Geocoding API",
      sourceUrl: "https://open-meteo.com/en/docs/geocoding-api",
      data: locations,
    });
  }));

  router.get("/reverse", asyncHandler(async (req, res) => {
    const latitude = parseCoordinate(req.query.latitude, -90, 90, "latitude");
    const longitude = parseCoordinate(req.query.longitude, -180, 180, "longitude");
    const language = typeof req.query.language === "string" ? req.query.language : "en";
    if (!["en", "te", "hi"].includes(language)) {
      throw new HttpError(400, "Choose a supported location-search language.");
    }
    const location = await reverseGeocode(latitude, longitude, language);
    res.json({
      source: "OpenStreetMap Nominatim",
      data: location,
    });
  }));

  router.get("/forecast", asyncHandler(async (req, res) => {
    const latitude = parseCoordinate(req.query.latitude, -90, 90, "latitude");
    const longitude = parseCoordinate(req.query.longitude, -180, 180, "longitude");
    if (req.query.refresh !== undefined && !["true", "false"].includes(req.query.refresh)) {
      throw new HttpError(400, "Refresh must be true or false.");
    }
    await sendForecast(
      { query: { latitude: String(latitude), longitude: String(longitude) } },
      res,
      { forceRefresh: req.query.refresh === "true" },
    );
  }));

  router.get("/", asyncHandler(async (req, res) => {
    if (req.query.refresh !== undefined && !["true", "false"].includes(req.query.refresh)) {
      throw new HttpError(400, "Refresh must be true or false.");
    }
    await sendForecast(req, res, {
      allowVillage: true,
      forceRefresh: req.query.refresh === "true",
    });
  }));

  return router;
}

