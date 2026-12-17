import axios from "axios";

export interface WeatherLocation {
  id: string;
  name: string;
  admin1?: string;
  admin2?: string;
  admin3?: string;
  admin4?: string;
  country: string;
  countryCode: string;
  latitude: number;
  longitude: number;
  timezone?: string;
}

export interface WeatherDay {
  date: string;
  weatherCode: number;
  temperatureMaxC: number;
  temperatureMinC: number;
  precipitationProbabilityMaxPercent: number | null;
  precipitationSumMm: number | null;
}

export interface WeatherForecast {
  source: "Open-Meteo";
  sourceUrl: "https://open-meteo.com/en/docs";
  licenceUrl: "https://open-meteo.com/en/terms";
  fetchedAt: string;
  timezone: string;
  current: {
    time: string;
    temperatureC: number;
    relativeHumidityPercent: number;
    windSpeedKmh: number;
    weatherCode: number;
    rainMm: number | null;
    precipitationMm: number | null;
  };
  daily: WeatherDay[];
}

const baseURL = import.meta.env.VITE_API_BASE_URL?.trim() || "/api";
const api = axios.create({ baseURL, timeout: 15000 });

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isOptionalNumber(value: unknown): value is number | null {
  return value === null || isFiniteNumber(value);
}

function isWeatherLocation(value: unknown): value is WeatherLocation {
  if (!value || typeof value !== "object") return false;
  const location = value as Record<string, unknown>;
  return (
    typeof location.id === "string" &&
    typeof location.name === "string" &&
    typeof location.country === "string" &&
    location.countryCode === "IN" &&
    isFiniteNumber(location.latitude) &&
    location.latitude >= -90 &&
    location.latitude <= 90 &&
    isFiniteNumber(location.longitude) &&
    location.longitude >= -180 &&
    location.longitude <= 180
  );
}

function isWeatherDay(value: unknown): value is WeatherDay {
  if (!value || typeof value !== "object") return false;
  const day = value as Record<string, unknown>;
  return (
    typeof day.date === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(day.date) &&
    isFiniteNumber(day.weatherCode) &&
    isFiniteNumber(day.temperatureMaxC) &&
    isFiniteNumber(day.temperatureMinC) &&
    isOptionalNumber(day.precipitationProbabilityMaxPercent) &&
    (day.precipitationProbabilityMaxPercent === null ||
      (day.precipitationProbabilityMaxPercent >= 0 && day.precipitationProbabilityMaxPercent <= 100)) &&
    isOptionalNumber(day.precipitationSumMm) &&
    (day.precipitationSumMm === null || day.precipitationSumMm >= 0)
  );
}

function isWeatherForecast(value: unknown): value is WeatherForecast {
  if (!value || typeof value !== "object") return false;
  const forecast = value as Record<string, unknown>;
  const current = forecast.current;
  if (!current || typeof current !== "object") return false;
  const currentValues = current as Record<string, unknown>;
  return (
    forecast.source === "Open-Meteo" &&
    forecast.sourceUrl === "https://open-meteo.com/en/docs" &&
    forecast.licenceUrl === "https://open-meteo.com/en/terms" &&
    typeof forecast.timezone === "string" &&
    typeof forecast.fetchedAt === "string" &&
    Number.isFinite(Date.parse(forecast.fetchedAt)) &&
    typeof currentValues.time === "string" &&
    isFiniteNumber(currentValues.temperatureC) &&
    isFiniteNumber(currentValues.relativeHumidityPercent) &&
    currentValues.relativeHumidityPercent >= 0 &&
    currentValues.relativeHumidityPercent <= 100 &&
    isFiniteNumber(currentValues.windSpeedKmh) &&
    currentValues.windSpeedKmh >= 0 &&
    isFiniteNumber(currentValues.weatherCode) &&
    isOptionalNumber(currentValues.rainMm) &&
    isOptionalNumber(currentValues.precipitationMm) &&
    Array.isArray(forecast.daily) &&
    forecast.daily.length === 7 &&
    forecast.daily.every(isWeatherDay)
  );
}

export const weatherService = {
  async searchLocations(
    query: string,
    language: "te" | "en" | "hi",
    signal?: AbortSignal,
  ): Promise<WeatherLocation[]> {
    const response = await api.get<{
      source?: string;
      data?: unknown;
    }>("/weather/locations", { params: { q: query, language }, signal });

    if (response.data.source !== "Open-Meteo Geocoding API" || !Array.isArray(response.data.data)) {
      throw new Error("The weather location service returned invalid data.");
    }

    if (!response.data.data.every(isWeatherLocation)) {
      throw new Error("The weather location service returned invalid location details.");
    }

    return response.data.data;
  },

  async getForecast(latitude: number, longitude: number, signal?: AbortSignal): Promise<WeatherForecast> {
    const response = await api.get<unknown>("/weather/forecast", {
      params: { latitude, longitude },
      signal,
    });

    if (!isWeatherForecast(response.data)) {
      throw new Error("The weather service returned invalid forecast data.");
    }

    return response.data;
  },

  async getVillageForecast(villageId: string, signal?: AbortSignal): Promise<WeatherForecast> {
    const response = await api.get<unknown>("/weather", {
      params: { villageId },
      signal,
    });
    if (!isWeatherForecast(response.data)) {
      throw new Error("The weather service returned invalid forecast data.");
    }
    return response.data;
  },
};
