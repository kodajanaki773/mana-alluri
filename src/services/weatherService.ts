import axios from "axios";

export interface WeatherLocation {
  id: string;
  name: string;
  featureCode?: string;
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
  sunrise: string;
  sunset: string;
}

export interface WeatherHour {
  time: string;
  temperatureC: number;
  precipitationProbabilityPercent: number | null;
  precipitationMm: number | null;
  windSpeedKmh: number;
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
    feelsLikeC: number | null;
    relativeHumidityPercent: number;
    windSpeedKmh: number;
    windDirectionDegrees: number | null;
    cloudCoverPercent: number | null;
    pressureHPa: number | null;
    weatherCode: number;
    rainMm: number | null;
    precipitationMm: number | null;
  };
  hourly: WeatherHour[];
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
    typeof location.countryCode === "string" &&
    /^[A-Z]{2}$/.test(location.countryCode) &&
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
    (day.precipitationSumMm === null || day.precipitationSumMm >= 0) &&
    typeof day.sunrise === "string" &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(day.sunrise) &&
    typeof day.sunset === "string" &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(day.sunset)
  );
}

function isWeatherHour(value: unknown): value is WeatherHour {
  if (!value || typeof value !== "object") return false;
  const hour = value as Record<string, unknown>;
  return (
    typeof hour.time === "string" &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(hour.time) &&
    isFiniteNumber(hour.temperatureC) &&
    isOptionalNumber(hour.precipitationProbabilityPercent) &&
    (hour.precipitationProbabilityPercent === null ||
      (hour.precipitationProbabilityPercent >= 0 && hour.precipitationProbabilityPercent <= 100)) &&
    isOptionalNumber(hour.precipitationMm) &&
    (hour.precipitationMm === null || hour.precipitationMm >= 0) &&
    isFiniteNumber(hour.windSpeedKmh) &&
    hour.windSpeedKmh >= 0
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
    isOptionalNumber(currentValues.feelsLikeC) &&
    isFiniteNumber(currentValues.relativeHumidityPercent) &&
    currentValues.relativeHumidityPercent >= 0 &&
    currentValues.relativeHumidityPercent <= 100 &&
    isFiniteNumber(currentValues.windSpeedKmh) &&
    currentValues.windSpeedKmh >= 0 &&
    isOptionalNumber(currentValues.windDirectionDegrees) &&
    (currentValues.windDirectionDegrees === null ||
      (currentValues.windDirectionDegrees >= 0 && currentValues.windDirectionDegrees <= 360)) &&
    isOptionalNumber(currentValues.cloudCoverPercent) &&
    (currentValues.cloudCoverPercent === null ||
      (currentValues.cloudCoverPercent >= 0 && currentValues.cloudCoverPercent <= 100)) &&
    isOptionalNumber(currentValues.pressureHPa) &&
    (currentValues.pressureHPa === null || currentValues.pressureHPa > 0) &&
    isFiniteNumber(currentValues.weatherCode) &&
    isOptionalNumber(currentValues.rainMm) &&
    isOptionalNumber(currentValues.precipitationMm) &&
    Array.isArray(forecast.hourly) &&
    forecast.hourly.length === 24 &&
    forecast.hourly.every(isWeatherHour) &&
    Array.isArray(forecast.daily) &&
    forecast.daily.length === 7 &&
    forecast.daily.every(isWeatherDay)
  );
}

function forecastCacheKey(latitude: number, longitude: number): string {
  return `mana-alluri-weather:${latitude.toFixed(4)}:${longitude.toFixed(4)}`;
}

function recentLocationIs(value: unknown): value is WeatherLocation {
  return isWeatherLocation(value);
}

const teluguConsonants: Record<string, string> = {
  "క": "k", "ఖ": "kh", "గ": "g", "ఘ": "gh", "ఙ": "ng",
  "చ": "ch", "ఛ": "chh", "జ": "j", "ఝ": "jh", "ఞ": "ny",
  "ట": "t", "ఠ": "th", "డ": "d", "ఢ": "dh", "ణ": "n",
  "త": "t", "థ": "th", "ద": "d", "ధ": "dh", "న": "n",
  "ప": "p", "ఫ": "ph", "బ": "b", "భ": "bh", "మ": "m",
  "య": "y", "ర": "r", "ఱ": "r", "ల": "l", "వ": "v",
  "శ": "sh", "ష": "sh", "స": "s", "హ": "h", "ళ": "l",
};

const teluguVowels: Record<string, string> = {
  "అ": "a", "ఆ": "a", "ఇ": "i", "ఈ": "i", "ఉ": "u", "ఊ": "u",
  "ఋ": "ru", "ౠ": "ru", "ఌ": "lu", "ౡ": "lu", "ఎ": "e", "ఏ": "e",
  "ఐ": "ai", "ఒ": "o", "ఓ": "o", "ఔ": "au",
};

const teluguVowelMarks: Record<string, string> = {
  "ా": "a", "ి": "i", "ీ": "i", "ు": "u", "ూ": "u", "ృ": "ru",
  "ౄ": "ru", "ౢ": "lu", "ౣ": "lu", "ె": "e", "ే": "e", "ై": "ai",
  "ొ": "o", "ో": "o", "ౌ": "au",
};

export function transliterateTeluguToEnglish(value: string): string {
  let result = "";
  let consonantNeedsVowel = false;

  for (const character of value) {
    const consonant = teluguConsonants[character];
    if (consonant) {
      if (consonantNeedsVowel) result += "a";
      result += consonant;
      consonantNeedsVowel = true;
      continue;
    }

    const vowel = teluguVowels[character];
    if (vowel) {
      if (consonantNeedsVowel) result += "a";
      result += vowel;
      consonantNeedsVowel = false;
      continue;
    }

    const vowelMark = teluguVowelMarks[character];
    if (vowelMark) {
      result += vowelMark;
      consonantNeedsVowel = false;
      continue;
    }

    if (character === "్") {
      consonantNeedsVowel = false;
      continue;
    }

    if (character === "ం" || character === "ఁ") {
      if (consonantNeedsVowel) result += "a";
      result += "m";
      consonantNeedsVowel = false;
      continue;
    }

    if (character === "ః") {
      if (consonantNeedsVowel) result += "a";
      result += "h";
      consonantNeedsVowel = false;
      continue;
    }

    if (character === "\u200c" || character === "\u200d") continue;
    if (consonantNeedsVowel) result += "a";
    result += character;
    consonantNeedsVowel = false;
  }

  if (consonantNeedsVowel) result += "a";
  return result.trim().replace(/\s+/g, " ");
}

async function requestForecast(
  latitude: number,
  longitude: number,
  signal: AbortSignal | undefined,
  forceRefresh: boolean,
): Promise<WeatherForecast> {
  const response = await api.get<unknown>("/weather/forecast", {
    params: { latitude, longitude, ...(forceRefresh ? { refresh: true } : {}) },
    signal,
  });
  if (!isWeatherForecast(response.data)) {
    throw new Error("The weather service returned invalid forecast data.");
  }
  return response.data;
}

export const weatherService = {
  async searchLocations(
    query: string,
    language: "te" | "en" | "hi",
    signal?: AbortSignal,
  ): Promise<WeatherLocation[]> {
    const transliteration = transliterateTeluguToEnglish(query);
    const searchTerms = transliteration.toLocaleLowerCase() === query.trim().toLocaleLowerCase()
      ? [query]
      : [query, transliteration];
    const responses = await Promise.allSettled(searchTerms.map(async (searchTerm) => {
      const response = await api.get<{
        source?: string;
        data?: unknown;
      }>("/weather/locations", { params: { q: searchTerm, language }, signal });

      if (response.data.source !== "Open-Meteo Geocoding API" || !Array.isArray(response.data.data)) {
        throw new Error("The weather location service returned invalid data.");
      }

      if (!response.data.data.every(isWeatherLocation)) {
        throw new Error("The weather location service returned invalid location details.");
      }

      return response.data.data;
    }));
    const successfulResponses = responses.filter(
      (response): response is PromiseFulfilledResult<WeatherLocation[]> => response.status === "fulfilled",
    );
    const failedResponse = responses.find(
      (response): response is PromiseRejectedResult => response.status === "rejected",
    );
    if (successfulResponses.length === 0 ||
      (failedResponse && successfulResponses.every((response) => response.value.length === 0))) {
      throw failedResponse?.reason ?? new Error("The weather location service returned no response.");
    }

    const uniqueLocations = new Map<string, WeatherLocation>();
    for (const { value: locations } of successfulResponses) {
      for (const location of locations) {
        uniqueLocations.set(`${location.id}:${location.latitude}:${location.longitude}`, location);
      }
    }
    return [...uniqueLocations.values()];
  },

  async getForecast(latitude: number, longitude: number, signal?: AbortSignal): Promise<WeatherForecast> {
    return requestForecast(latitude, longitude, signal, false);
  },

  async refreshForecast(latitude: number, longitude: number, signal?: AbortSignal): Promise<WeatherForecast> {
    return requestForecast(latitude, longitude, signal, true);
  },

  async reverseLocation(
    latitude: number,
    longitude: number,
    language: "te" | "en" | "hi",
    signal?: AbortSignal,
  ): Promise<WeatherLocation> {
    const response = await api.get<{ source?: string; data?: unknown }>("/weather/reverse", {
      params: { latitude, longitude, language },
      signal,
    });
    if (response.data.source !== "OpenStreetMap Nominatim" || !recentLocationIs(response.data.data)) {
      throw new Error("The location service returned invalid nearby-place details.");
    }
    return response.data.data;
  },

  readCachedForecast(latitude: number, longitude: number): WeatherForecast | null {
    const key = forecastCacheKey(latitude, longitude);
    try {
      const serialized = window.localStorage.getItem(key);
      if (!serialized) return null;
      const cached: unknown = JSON.parse(serialized);
      if (isWeatherForecast(cached)) return cached;
      window.localStorage.removeItem(key);
      console.warn("Discarded invalid locally cached weather data.");
      return null;
    } catch (error) {
      console.error("Could not read locally cached weather data.", error);
      return null;
    }
  },

  storeCachedForecast(latitude: number, longitude: number, forecast: WeatherForecast): void {
    try {
      window.localStorage.setItem(forecastCacheKey(latitude, longitude), JSON.stringify(forecast));
    } catch (error) {
      console.error("Could not save weather data for offline use.", error);
    }
  },

  readRecentLocations(): WeatherLocation[] {
    try {
      const serialized = window.localStorage.getItem("mana-alluri-weather-recent-locations");
      if (!serialized) return [];
      const recent: unknown = JSON.parse(serialized);
      if (!Array.isArray(recent) || !recent.every(recentLocationIs)) {
        throw new Error("Recently searched locations have an invalid format.");
      }
      return recent;
    } catch (error) {
      console.error("Could not read recently searched locations.", error);
      return [];
    }
  },

  storeRecentLocation(location: WeatherLocation): WeatherLocation[] {
    if (!recentLocationIs(location)) throw new Error("Cannot save invalid location details.");
    const recent = [
      location,
      ...this.readRecentLocations().filter((item) => item.id !== location.id),
    ].slice(0, 8);
    try {
      window.localStorage.setItem("mana-alluri-weather-recent-locations", JSON.stringify(recent));
    } catch (error) {
      console.error("Could not save recently searched locations.", error);
    }
    return recent;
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
