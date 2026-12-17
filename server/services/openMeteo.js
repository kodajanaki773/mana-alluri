import { HttpError } from "../lib/http.js";

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const LOCATION_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const FORECAST_CACHE_TTL_MS = 15 * 60 * 1000;
const MAX_CACHE_ENTRIES = 256;

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function optionalNumber(value) {
  return value === null || isFiniteNumber(value) ? value : null;
}

function isOptionalNumber(value) {
  return value === null || isFiniteNumber(value);
}

function isValidLocation(value) {
  return value &&
    (typeof value.id === "number" || typeof value.id === "string") &&
    typeof value.name === "string" &&
    value.name.trim().length > 0 &&
    value.country_code === "IN" &&
    isFiniteNumber(value.latitude) &&
    value.latitude >= -90 &&
    value.latitude <= 90 &&
    isFiniteNumber(value.longitude) &&
    value.longitude >= -180 &&
    value.longitude <= 180;
}

function normalizeLocation(value) {
  return {
    id: String(value.id),
    name: value.name.trim(),
    admin1: typeof value.admin1 === "string" ? value.admin1 : undefined,
    admin2: typeof value.admin2 === "string" ? value.admin2 : undefined,
    admin3: typeof value.admin3 === "string" ? value.admin3 : undefined,
    admin4: typeof value.admin4 === "string" ? value.admin4 : undefined,
    country: typeof value.country === "string" ? value.country : "India",
    countryCode: "IN",
    latitude: value.latitude,
    longitude: value.longitude,
    timezone: typeof value.timezone === "string" ? value.timezone : undefined,
  };
}

function normalizeForecast(payload) {
  const current = payload?.current;
  const daily = payload?.daily;
  const dailyKeys = [
    "time",
    "weather_code",
    "temperature_2m_max",
    "temperature_2m_min",
    "precipitation_probability_max",
    "precipitation_sum",
  ];

  if (
    !current ||
    typeof current.time !== "string" ||
    typeof payload.timezone !== "string" ||
    !isFiniteNumber(current.temperature_2m) ||
    !isFiniteNumber(current.relative_humidity_2m) ||
    current.relative_humidity_2m < 0 ||
    current.relative_humidity_2m > 100 ||
    !isFiniteNumber(current.wind_speed_10m) ||
    current.wind_speed_10m < 0 ||
    !Number.isInteger(current.weather_code) ||
    current.weather_code < 0 ||
    !isOptionalNumber(current.rain) ||
    !isOptionalNumber(current.precipitation) ||
    (current.rain !== null && current.rain < 0) ||
    (current.precipitation !== null && current.precipitation < 0) ||
    !daily ||
    dailyKeys.some((key) => !Array.isArray(daily[key]) || daily[key].length < 7)
  ) {
    throw new HttpError(502, "Open-Meteo returned incomplete weather data.");
  }

  const days = daily.time.slice(0, 7).map((date, index) => {
    const code = daily.weather_code[index];
    const maximum = daily.temperature_2m_max[index];
    const minimum = daily.temperature_2m_min[index];
    const probability = optionalNumber(daily.precipitation_probability_max[index]);
    const precipitation = optionalNumber(daily.precipitation_sum[index]);

    if (
      typeof date !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !Number.isInteger(code) ||
      code < 0 ||
      !isFiniteNumber(maximum) ||
      !isFiniteNumber(minimum) ||
      maximum < minimum ||
      (probability !== null && (probability < 0 || probability > 100)) ||
      (precipitation !== null && precipitation < 0)
    ) {
      throw new HttpError(502, "Open-Meteo returned incomplete weather data.");
    }

    return {
      date,
      weatherCode: code,
      temperatureMaxC: maximum,
      temperatureMinC: minimum,
      precipitationProbabilityMaxPercent: probability,
      precipitationSumMm: precipitation,
    };
  });

  return {
    timezone: payload.timezone,
    current: {
      time: current.time,
      temperatureC: current.temperature_2m,
      relativeHumidityPercent: current.relative_humidity_2m,
      windSpeedKmh: current.wind_speed_10m,
      weatherCode: current.weather_code,
      rainMm: optionalNumber(current.rain),
      precipitationMm: optionalNumber(current.precipitation),
    },
    daily: days,
  };
}

export function createOpenMeteoProvider({
  fetchImpl = globalThis.fetch,
  now = Date.now,
} = {}) {
  const cache = new Map();

  async function getJson(url) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetchImpl(url, {
        headers: { Accept: "application/json" },
        signal: controller.signal,
      });
      if (!response.ok) throw new HttpError(502, "Open-Meteo is temporarily unavailable.");
      return await response.json();
    } catch (error) {
      if (error instanceof HttpError) throw error;
      throw new HttpError(502, "Open-Meteo is temporarily unavailable.");
    } finally {
      clearTimeout(timeout);
    }
  }

  async function getCached(key, ttlMs, load) {
    const cached = cache.get(key);
    if (cached && now() - cached.cachedAt < ttlMs) return cached.value;

    const value = await load();
    cache.set(key, { value, cachedAt: now() });
    while (cache.size > MAX_CACHE_ENTRIES) {
      cache.delete(cache.keys().next().value);
    }
    return value;
  }

  return {
    async searchLocations(query, language = "en") {
      const normalizedQuery = query.trim().replace(/\s+/g, " ");
      const key = `locations:${language}:${normalizedQuery.toLocaleLowerCase()}`;
      return getCached(key, LOCATION_CACHE_TTL_MS, async () => {
        const url = new URL(GEOCODING_URL);
        url.search = new URLSearchParams({
          name: normalizedQuery,
          count: "100",
          language,
          format: "json",
          countryCode: "IN",
        }).toString();
        const payload = await getJson(url);
        if (!payload || typeof payload !== "object") {
          throw new HttpError(502, "Open-Meteo returned invalid location data.");
        }
        if (payload?.results !== undefined && !Array.isArray(payload.results)) {
          throw new HttpError(502, "Open-Meteo returned invalid location data.");
        }
        return (payload.results ?? [])
          .filter((location) =>
            isValidLocation(location) &&
            typeof location.admin2 === "string" &&
            location.admin2.toLocaleLowerCase().includes("alluri sitharama raju"),
          )
          .map(normalizeLocation);
      });
    },

    async getForecast(latitude, longitude) {
      const key = `forecast:${latitude.toFixed(4)}:${longitude.toFixed(4)}`;
      return getCached(key, FORECAST_CACHE_TTL_MS, async () => {
        const url = new URL(FORECAST_URL);
        url.search = new URLSearchParams({
          latitude: String(latitude),
          longitude: String(longitude),
          current: "temperature_2m,relative_humidity_2m,precipitation,rain,weather_code,wind_speed_10m",
          daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum",
          forecast_days: "7",
          timezone: "auto",
          temperature_unit: "celsius",
          wind_speed_unit: "kmh",
          precipitation_unit: "mm",
          timeformat: "iso8601",
        }).toString();
        const forecast = normalizeForecast(await getJson(url));
        return { ...forecast, fetchedAt: new Date(now()).toISOString() };
      });
    },
  };
}
