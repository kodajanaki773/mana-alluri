import { HttpError } from "../lib/http.js";

const REVERSE_URL = "https://nominatim.openstreetmap.org/reverse";
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_CACHE_ENTRIES = 256;

function firstValue(...values) {
  return values.find((value) => typeof value === "string" && value.trim())?.trim();
}

function normalizeLocation(payload, latitude, longitude) {
  const address = payload?.address;
  if (!address || typeof address !== "object") {
    throw new HttpError(502, "The reverse geocoder returned incomplete location details.");
  }
  const name = firstValue(
    address.village,
    address.town,
    address.city,
    address.hamlet,
    address.municipality,
    address.suburb,
    address.neighbourhood,
    address.county,
    address.state_district,
    address.state,
    address.country,
    payload.display_name?.split(",")[0],
  );
  const countryCode = typeof address.country_code === "string" ? address.country_code.toUpperCase() : "";
  if (!name || !/^[A-Z]{2}$/.test(countryCode) || !Number.isInteger(payload.place_id)) {
    throw new HttpError(502, "The reverse geocoder returned incomplete location details.");
  }

  return {
    id: `osm:${payload.place_id}`,
    name,
    featureCode: [payload.category, payload.type].filter(Boolean).join(":") || undefined,
    admin1: firstValue(address.state),
    admin2: firstValue(address.state_district, address.district),
    admin3: firstValue(address.county),
    admin4: firstValue(address.city_district, address.suburb, address.neighbourhood),
    country: firstValue(address.country) ?? "",
    countryCode,
    latitude,
    longitude,
  };
}

export function createReverseGeocoder({ fetchImpl = globalThis.fetch, now = Date.now } = {}) {
  const cache = new Map();
  let requestQueue = Promise.resolve();
  let lastRequestAt = 0;

  async function getJson(url, language) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetchImpl(url, {
        headers: {
          Accept: "application/json",
          "Accept-Language": `${language},en;q=0.8`,
          "User-Agent": "MANA-ALLURI-weather/1.0 (https://github.com/kodajanaki773/mana-alluri)",
        },
        signal: controller.signal,
      });
      if (response.status === 404) throw new HttpError(404, "No nearby named location was found.");
      if (!response.ok) throw new HttpError(502, "The nearby location service is temporarily unavailable.");
      return await response.json();
    } catch (error) {
      if (error instanceof HttpError) throw error;
      throw new HttpError(502, "The nearby location service is temporarily unavailable.");
    } finally {
      clearTimeout(timeout);
    }
  }

  async function request(url, language) {
    const job = requestQueue.then(async () => {
      const waitMs = Math.max(0, 1000 - (now() - lastRequestAt));
      if (waitMs) await new Promise((resolve) => setTimeout(resolve, waitMs));
      lastRequestAt = now();
      return getJson(url, language);
    });
    requestQueue = job.then(() => undefined, () => undefined);
    return job;
  }

  return async function reverseGeocode(latitude, longitude, language = "en") {
    const key = `${latitude.toFixed(4)}:${longitude.toFixed(4)}:${language}`;
    const cached = cache.get(key);
    if (cached && now() - cached.cachedAt < CACHE_TTL_MS) return cached.location;

    const url = new URL(REVERSE_URL);
    url.search = new URLSearchParams({
      format: "jsonv2",
      lat: String(latitude),
      lon: String(longitude),
      zoom: "10",
      addressdetails: "1",
      "accept-language": language,
    }).toString();
    const location = normalizeLocation(await request(url, language), latitude, longitude);
    cache.set(key, { location, cachedAt: now() });
    while (cache.size > MAX_CACHE_ENTRIES) cache.delete(cache.keys().next().value);
    return location;
  };
}
