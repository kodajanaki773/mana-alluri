export type VillageMapCandidate = {
  id: string;
  latitude: number;
  longitude: number;
  displayName: string;
  placeType: string;
};

const resultCache = new Map<string, VillageMapCandidate[]>();
let nextRequestAt = 0;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseCandidate(value: unknown, index: number): VillageMapCandidate | null {
  if (
    !isRecord(value) ||
    typeof value.display_name !== "string" ||
    !value.display_name.trim() ||
    (typeof value.lat !== "string" && typeof value.lat !== "number") ||
    (typeof value.lon !== "string" && typeof value.lon !== "number") ||
    (typeof value.lat === "string" && !value.lat.trim()) ||
    (typeof value.lon === "string" && !value.lon.trim())
  ) {
    return null;
  }

  const latitude = Number(value.lat);
  const longitude = Number(value.lon);
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return null;
  }

  const placeType = typeof value.type === "string" ? value.type : "place";
  const placeId = value.osm_id ?? value.place_id ?? index;
  const osmType = typeof value.osm_type === "string" ? value.osm_type : "place";

  return {
    id: `${osmType}-${String(placeId)}-${latitude}-${longitude}`,
    latitude,
    longitude,
    displayName: value.display_name,
    placeType,
  };
}

function waitForRequestSlot(signal: AbortSignal): Promise<void> {
  const now = Date.now();
  const requestAt = Math.max(now, nextRequestAt);
  nextRequestAt = requestAt + 1000;
  const delay = requestAt - now;

  if (delay === 0) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, delay);
    const onAbort = () => {
      window.clearTimeout(timer);
      reject(new DOMException("Map search was cancelled.", "AbortError"));
    };
    signal.addEventListener("abort", onAbort, { once: true });
  });
}

export async function searchVillageLocation(
  query: string,
  signal: AbortSignal,
): Promise<VillageMapCandidate[]> {
  const normalizedQuery = query.trim().replace(/\s+/g, " ").toLocaleLowerCase();
  if (!normalizedQuery) throw new Error("A village name is required for map search.");

  const cachedResults = resultCache.get(normalizedQuery);
  if (cachedResults) return cachedResults;

  await waitForRequestSlot(signal);
  if (signal.aborted) throw new DOMException("Map search was cancelled.", "AbortError");

  const parameters = new URLSearchParams({
    q: query.trim().replace(/\s+/g, " "),
    format: "jsonv2",
    addressdetails: "1",
    limit: "5",
  });
  const response = await fetch(`https://nominatim.openstreetmap.org/search?${parameters}`, {
    headers: { Accept: "application/json" },
    referrerPolicy: "strict-origin-when-cross-origin",
    signal,
  });
  if (!response.ok) {
    throw new Error(`OpenStreetMap search returned HTTP ${response.status}.`);
  }

  const payload: unknown = await response.json();
  if (!Array.isArray(payload)) {
    throw new Error("OpenStreetMap returned an unexpected map-search response.");
  }

  const candidates = payload
    .map((item, index) => parseCandidate(item, index))
    .filter((item): item is VillageMapCandidate => item !== null);
  if (payload.length > 0 && candidates.length === 0) {
    throw new Error("OpenStreetMap returned map results that could not be validated.");
  }

  if (candidates.length > 0) {
    if (resultCache.size >= 100) {
      const oldestQuery = resultCache.keys().next().value;
      if (oldestQuery) resultCache.delete(oldestQuery);
    }
    resultCache.set(normalizedQuery, candidates);
  }

  return candidates;
}
