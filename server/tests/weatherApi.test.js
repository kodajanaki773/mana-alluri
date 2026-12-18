import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { createApp } from "../app.js";
import { Village } from "../models/index.js";
import { createOpenMeteoProvider } from "../services/openMeteo.js";

const appConfig = {
  jwtSecret: "test-secret-that-is-long-enough-to-pass-config",
  tokenTtl: "15m",
  corsOrigin: "http://localhost:5173",
};

function makeForecastPayload() {
  return {
    timezone: "Asia/Kolkata",
    current: {
      time: "2026-12-09T12:00",
      temperature_2m: 23.4,
      apparent_temperature: 24.1,
      relative_humidity_2m: 61,
      wind_speed_10m: 7.2,
      wind_direction_10m: 175,
      cloud_cover: 40,
      pressure_msl: 1011.3,
      weather_code: 2,
      rain: 0,
      precipitation: 0,
    },
    hourly: {
      time: Array.from({ length: 24 }, (_, index) => `2026-12-09T${String(index).padStart(2, "0")}:00`),
      temperature_2m: Array(24).fill(23),
      precipitation_probability: Array(24).fill(15),
      precipitation: Array(24).fill(0.1),
      wind_speed_10m: Array(24).fill(7.2),
    },
    daily: {
      time: Array.from({ length: 7 }, (_, index) => `2026-12-${String(index + 9).padStart(2, "0")}`),
      weather_code: Array(7).fill(2),
      temperature_2m_max: Array(7).fill(29),
      temperature_2m_min: Array(7).fill(19),
      precipitation_probability_max: Array(7).fill(15),
      precipitation_sum: Array(7).fill(0.2),
      sunrise: Array.from({ length: 7 }, (_, index) => `2026-12-${String(index + 9).padStart(2, "0")}T06:20`),
      sunset: Array.from({ length: 7 }, (_, index) => `2026-12-${String(index + 9).padStart(2, "0")}T17:40`),
    },
  };
}

function makeHttpResponse(payload, ok = true) {
  return { ok, json: async () => payload };
}

test("weather location lookup returns global matches and caches provider responses", async () => {
  let now = Date.parse("2026-12-09T00:00:00.000Z");
  let requestCount = 0;
  const provider = createOpenMeteoProvider({
    now: () => now,
    fetchImpl: async (url) => {
      requestCount += 1;
      const requestUrl = new URL(url);
      assert.equal(requestUrl.hostname, "geocoding-api.open-meteo.com");
      assert.equal(requestUrl.searchParams.has("countryCode"), false);
      assert.equal(requestUrl.searchParams.get("count"), "100");
      assert.equal(requestUrl.searchParams.get("language"), "en");
      return makeHttpResponse({
        results: [
          {
            id: 1,
            name: "Test Location",
            country_code: "IN",
            country: "India",
            admin2: "Alluri Sitharama Raju",
            latitude: 17.2,
            longitude: 82.4,
          },
          {
            id: 2,
            name: "Foreign Location",
            country_code: "US",
            country: "United States",
            admin2: "Some District",
            latitude: 40,
            longitude: -70,
          },
          {
            id: 3,
            name: "Other Andhra Place",
            country_code: "IN",
            country: "India",
            admin1: "Andhra Pradesh",
            admin2: "Another District",
            latitude: 16,
            longitude: 80,
          },
        ],
      });
    },
  });

  const first = await provider.searchLocations("Test Location");
  const second = await provider.searchLocations("test   location");
  assert.equal(first.length, 3);
  assert.equal(first[0].name, "Test Location");
  assert.equal(first[1].name, "Foreign Location");
  assert.equal(first[2].name, "Other Andhra Place");
  assert.equal(first[1].countryCode, "US");
  assert.deepEqual(second, first);
  assert.equal(requestCount, 1);

  now += 24 * 60 * 60 * 1000;
  await provider.searchLocations("Test Location");
  assert.equal(requestCount, 2);
});

test("weather forecast returns validated current data and exactly seven days", async () => {
  let now = Date.parse("2026-12-09T00:00:00.000Z");
  let requestCount = 0;
  const provider = createOpenMeteoProvider({
    now: () => now,
    fetchImpl: async (url) => {
      requestCount += 1;
      const requestUrl = new URL(url);
      assert.equal(requestUrl.hostname, "api.open-meteo.com");
      assert.equal(requestUrl.searchParams.get("forecast_days"), "7");
      assert.equal(requestUrl.searchParams.get("forecast_hours"), "24");
      assert.equal(requestUrl.searchParams.get("wind_speed_unit"), "kmh");
      assert.match(requestUrl.searchParams.get("current"), /apparent_temperature/);
      assert.match(requestUrl.searchParams.get("hourly"), /precipitation_probability/);
      assert.match(requestUrl.searchParams.get("daily"), /sunrise/);
      return makeHttpResponse(makeForecastPayload());
    },
  });

  const first = await provider.getForecast(17.2, 82.4);
  const cached = await provider.getForecast(17.2, 82.4);
  assert.equal(first.daily.length, 7);
  assert.equal(first.hourly.length, 24);
  assert.equal(first.current.temperatureC, 23.4);
  assert.equal(first.current.feelsLikeC, 24.1);
  assert.equal(first.current.windDirectionDegrees, 175);
  assert.equal(first.daily[0].sunrise, "2026-12-09T06:20");
  assert.equal(first.current.rainMm, 0);
  assert.equal(first.fetchedAt, new Date(now).toISOString());
  assert.deepEqual(cached, first);
  assert.equal(requestCount, 1);

  await provider.getForecast(17.2, 82.4, { forceRefresh: true });
  assert.equal(requestCount, 2);

  now += 15 * 60 * 1000;
  await provider.getForecast(17.2, 82.4);
  assert.equal(requestCount, 3);
});

test("weather API validates query input and returns provider attribution", async () => {
  const server = createServer(createApp(appConfig, {
    weatherProvider: {
      async searchLocations(query, language) {
        assert.equal(language, "en");
        return [{
          id: "1",
          name: query,
          country: "India",
          countryCode: "IN",
          latitude: 17.2,
          longitude: 82.4,
        }];
      },
      async getForecast() {
        return {
          timezone: "Asia/Kolkata",
          fetchedAt: "2026-12-09T00:00:00.000Z",
          current: {
            time: "2026-12-09T12:00",
            temperatureC: 23.4,
            feelsLikeC: 24.1,
            relativeHumidityPercent: 61,
            windSpeedKmh: 7.2,
            windDirectionDegrees: 175,
            cloudCoverPercent: 40,
            pressureHPa: 1011.3,
            weatherCode: 2,
            rainMm: 0,
            precipitationMm: 0,
          },
          hourly: Array.from({ length: 24 }, (_, index) => ({
            time: `2026-12-09T${String(index).padStart(2, "0")}:00`,
            temperatureC: 23,
            precipitationProbabilityPercent: 15,
            precipitationMm: 0.1,
            windSpeedKmh: 7.2,
          })),
          daily: Array.from({ length: 7 }, (_, index) => ({
            date: `2026-12-${String(index + 9).padStart(2, "0")}`,
            weatherCode: 2,
            temperatureMaxC: 29,
            temperatureMinC: 19,
            precipitationProbabilityMaxPercent: 15,
            precipitationSumMm: 0.2,
            sunrise: `2026-12-${String(index + 9).padStart(2, "0")}T06:20`,
            sunset: `2026-12-${String(index + 9).padStart(2, "0")}T17:40`,
          })),
        };
      },
    },
    reverseGeocoder: async (latitude, longitude, language) => ({
      id: "osm:1",
      name: "Test Nearby Place",
      country: "India",
      countryCode: "IN",
      admin1: "Andhra Pradesh",
      latitude,
      longitude,
      language,
    }),
  }));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();

  try {
    const invalidSearch = await fetch(`http://127.0.0.1:${port}/api/weather/locations?q=x`);
    assert.equal(invalidSearch.status, 400);

    const invalidLanguage = await fetch(
      `http://127.0.0.1:${port}/api/weather/locations?q=Test&language=fr`,
    );
    assert.equal(invalidLanguage.status, 400);

    const locationResponse = await fetch(`http://127.0.0.1:${port}/api/weather/locations?q=Test`);
    const locationBody = await locationResponse.json();
    assert.equal(locationResponse.status, 200);
    assert.equal(locationBody.source, "Open-Meteo Geocoding API");
    assert.equal(locationBody.data[0].name, "Test");

    const reverseResponse = await fetch(
      `http://127.0.0.1:${port}/api/weather/reverse?latitude=17.2&longitude=82.4&language=te`,
    );
    const reverseBody = await reverseResponse.json();
    assert.equal(reverseResponse.status, 200);
    assert.equal(reverseBody.source, "OpenStreetMap Nominatim");
    assert.equal(reverseBody.data.name, "Test Nearby Place");

    const invalidCoordinates = await fetch(
      `http://127.0.0.1:${port}/api/weather/forecast?latitude=91&longitude=82`,
    );
    assert.equal(invalidCoordinates.status, 400);

    const forecastResponse = await fetch(
      `http://127.0.0.1:${port}/api/weather/forecast?latitude=17.2&longitude=82.4`,
    );
    const forecastBody = await forecastResponse.json();
    assert.equal(forecastResponse.status, 200);
    assert.equal(forecastBody.source, "Open-Meteo");
    assert.equal(forecastBody.sourceUrl, "https://open-meteo.com/en/docs");
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
});

test("Open-Meteo failures return an explicit upstream error", async () => {
  const provider = createOpenMeteoProvider({
    fetchImpl: async () => makeHttpResponse({}, false),
  });
  await assert.rejects(provider.searchLocations("Test Location"), {
    status: 502,
    message: "Open-Meteo is temporarily unavailable.",
  });
});

test("weather endpoint accepts confirmed coordinates or a village with verified coordinates", async () => {
  const originalFindOne = Village.findOne;
  const id = "507f1f77bcf86cd799439011";
  Village.findOne = (filter) => {
    assert.equal(filter.status, "Verified");
    assert.equal(filter["coordinates.status"], "Verified");
    return {
      lean: async () => ({
        name: "Verified village",
        mandal: "Paderu",
        district: "Alluri Sitharama Raju",
        state: "Andhra Pradesh",
        coordinates: {
          latitude: 17.2,
          longitude: 82.4,
          status: "Verified",
          verifiedAt: new Date("2026-03-01T10:00:00.000Z"),
        },
      }),
    };
  };
  let forecastRequests = 0;
  const forecast = {
    timezone: "Asia/Kolkata",
    fetchedAt: "2026-12-09T00:00:00.000Z",
    current: {
      time: "2026-12-09T12:00",
      temperatureC: 23.4,
      feelsLikeC: 24.1,
      relativeHumidityPercent: 61,
      windSpeedKmh: 7.2,
      windDirectionDegrees: 175,
      cloudCoverPercent: 40,
      pressureHPa: 1011.3,
      weatherCode: 2,
      rainMm: 0,
      precipitationMm: 0,
    },
    hourly: Array.from({ length: 24 }, (_, index) => ({
      time: `2026-12-09T${String(index).padStart(2, "0")}:00`,
      temperatureC: 23,
      precipitationProbabilityPercent: 15,
      precipitationMm: 0.1,
      windSpeedKmh: 7.2,
    })),
    daily: Array.from({ length: 7 }, (_, index) => ({
      date: `2026-12-${String(index + 9).padStart(2, "0")}`,
      weatherCode: 2,
      temperatureMaxC: 29,
      temperatureMinC: 19,
      precipitationProbabilityMaxPercent: 15,
      precipitationSumMm: 0.2,
      sunrise: `2026-12-${String(index + 9).padStart(2, "0")}T06:20`,
      sunset: `2026-12-${String(index + 9).padStart(2, "0")}T17:40`,
    })),
  };
  const server = createServer(createApp(appConfig, {
    weatherProvider: {
      async searchLocations() { return []; },
      async getForecast(latitude, longitude) {
        forecastRequests += 1;
        assert.equal(latitude, 17.2);
        assert.equal(longitude, 82.4);
        return forecast;
      },
    },
  }));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();

  try {
    const villageResponse = await fetch(`http://127.0.0.1:${port}/api/weather?villageId=${id}`);
    const villageBody = await villageResponse.json();
    assert.equal(villageResponse.status, 200);
    assert.equal(villageBody.source, "Open-Meteo");
    assert.equal(villageBody.location.name, "Verified village");
    assert.equal(villageBody.daily.length, 7);

    const coordinatesResponse = await fetch(`http://127.0.0.1:${port}/api/weather?latitude=17.2&longitude=82.4`);
    assert.equal(coordinatesResponse.status, 200);
    assert.equal(forecastRequests, 2);

    const invalidCoordinates = await fetch(`http://127.0.0.1:${port}/api/weather?latitude=91&longitude=82`);
    assert.equal(invalidCoordinates.status, 400);
  } finally {
    Village.findOne = originalFindOne;
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
});

