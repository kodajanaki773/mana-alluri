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
    typeof value.country_code === "string" &&
    /^[a-z]{2}$/i.test(value.country_code) &&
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
    featureCode: typeof value.feature_code === "string" ? value.feature_code : undefined,
    admin1: typeof value.admin1 === "string" ? value.admin1 : undefined,
    admin2: typeof value.admin2 === "string" ? value.admin2 : undefined,
    admin3: typeof value.admin3 === "string" ? value.admin3 : undefined,
    admin4: typeof value.admin4 === "string" ? value.admin4 : undefined,
    country: typeof value.country === "string" ? value.country : "India",
    countryCode: value.country_code.toUpperCase(),
    latitude: value.latitude,
    longitude: value.longitude,
    timezone: typeof value.timezone === "string" ? value.timezone : undefined,
  };
}

function normalizeForecast(payload) {
  const current = payload?.current;
  const hourly = payload?.hourly;
  const daily = payload?.daily;
  const hourlyKeys = ["time", "temperature_2m", "precipitation_probability", "precipitation", "wind_speed_10m"];
  const dailyKeys = [
    "time",
    "weather_code",
    "temperature_2m_max",
    "temperature_2m_min",
    "precipitation_probability_max",
    "precipitation_sum",
    "sunrise",
    "sunset",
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
    !isOptionalNumber(current.apparent_temperature) ||
    !isOptionalNumber(current.wind_direction_10m) ||
    (current.wind_direction_10m !== null && (current.wind_direction_10m < 0 || current.wind_direction_10m > 360)) ||
    !isOptionalNumber(current.cloud_cover) ||
    (current.cloud_cover !== null && (current.cloud_cover < 0 || current.cloud_cover > 100)) ||
    !isOptionalNumber(current.pressure_msl) ||
    (current.pressure_msl !== null && current.pressure_msl <= 0) ||
    !Number.isInteger(current.weather_code) ||
    current.weather_code < 0 ||
    !isOptionalNumber(current.rain) ||
    !isOptionalNumber(current.precipitation) ||
    (current.rain !== null && current.rain < 0) ||
    (current.precipitation !== null && current.precipitation < 0) ||
    !hourly ||
    hourlyKeys.some((key) => !Array.isArray(hourly[key]) || hourly[key].length < 24) ||
    !daily ||
    dailyKeys.some((key) => !Array.isArray(daily[key]) || daily[key].length < 7)
  ) {
    throw new HttpError(502, "Open-Meteo returned incomplete weather data.");
  }

  const hours = hourly.time.slice(0, 24).map((time, index) => {
    const temperature = hourly.temperature_2m[index];
    const probability = optionalNumber(hourly.precipitation_probability[index]);
    const precipitation = optionalNumber(hourly.precipitation[index]);
    const windSpeed = hourly.wind_speed_10m[index];

    if (
      typeof time !== "string" ||
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(time) ||
      !isFiniteNumber(temperature) ||
      (probability !== null && (probability < 0 || probability > 100)) ||
      (precipitation !== null && precipitation < 0) ||
      !isFiniteNumber(windSpeed) ||
      windSpeed < 0
    ) {
      throw new HttpError(502, "Open-Meteo returned incomplete weather data.");
    }

    return {
      time,
      temperatureC: temperature,
      precipitationProbabilityPercent: probability,
      precipitationMm: precipitation,
      windSpeedKmh: windSpeed,
    };
  });

  const days = daily.time.slice(0, 7).map((date, index) => {
    const code = daily.weather_code[index];
    const maximum = daily.temperature_2m_max[index];
    const minimum = daily.temperature_2m_min[index];
    const probability = optionalNumber(daily.precipitation_probability_max[index]);
    const precipitation = optionalNumber(daily.precipitation_sum[index]);
    const sunrise = daily.sunrise[index];
    const sunset = daily.sunset[index];

    if (
      typeof date !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !Number.isInteger(code) ||
      code < 0 ||
      !isFiniteNumber(maximum) ||
      !isFiniteNumber(minimum) ||
      maximum < minimum ||
      (probability !== null && (probability < 0 || probability > 100)) ||
      (precipitation !== null && precipitation < 0) ||
      typeof sunrise !== "string" ||
      typeof sunset !== "string" ||
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(sunrise) ||
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(sunset)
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
      sunrise,
      sunset,
    };
  });

  return {
    timezone: payload.timezone,
    current: {
      time: current.time,
      temperatureC: current.temperature_2m,
      feelsLikeC: optionalNumber(current.apparent_temperature),
      relativeHumidityPercent: current.relative_humidity_2m,
      windSpeedKmh: current.wind_speed_10m,
      windDirectionDegrees: optionalNumber(current.wind_direction_10m),
      cloudCoverPercent: optionalNumber(current.cloud_cover),
      pressureHPa: optionalNumber(current.pressure_msl),
      weatherCode: current.weather_code,
      rainMm: optionalNumber(current.rain),
      precipitationMm: optionalNumber(current.precipitation),
    },
    hourly: hours,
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

  async function getCached(key, ttlMs, load, forceRefresh = false) {
    const cached = cache.get(key);
    if (!forceRefresh && cached && now() - cached.cachedAt < ttlMs) return cached.value;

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
        }).toString();
        const payload = await getJson(url);
        if (!payload || typeof payload !== "object") {
          throw new HttpError(502, "Open-Meteo returned invalid location data.");
        }
        if (payload?.results !== undefined && !Array.isArray(payload.results)) {
          throw new HttpError(502, "Open-Meteo returned invalid location data.");
        }
        return (payload.results ?? [])
          .filter(isValidLocation)
          .map(normalizeLocation);
      });
    },

    async getForecast(latitude, longitude, { forceRefresh = false } = {}) {
      const key = `forecast:${latitude.toFixed(4)}:${longitude.toFixed(4)}`;
      return getCached(key, FORECAST_CACHE_TTL_MS, async () => {
        const url = new URL(FORECAST_URL);
        url.search = new URLSearchParams({
          latitude: String(latitude),
          longitude: String(longitude),
          current: "temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,rain,weather_code,wind_speed_10m,wind_direction_10m,cloud_cover,pressure_msl",
          hourly: "temperature_2m,precipitation_probability,precipitation,wind_speed_10m",
          daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,sunrise,sunset",
          forecast_days: "7",
          forecast_hours: "24",
          timezone: "auto",
          temperature_unit: "celsius",
          wind_speed_unit: "kmh",
          precipitation_unit: "mm",
          timeformat: "iso8601",
        }).toString();
        const forecast = normalizeForecast(await getJson(url));
        return { ...forecast, fetchedAt: new Date(now()).toISOString() };
      }, forceRefresh);
    },
  };
}
