import test from "node:test";
import assert from "node:assert/strict";
import { createReverseGeocoder } from "../services/reverseGeocode.js";

test("reverse geocoding returns and caches the nearest named location", async () => {
  let requests = 0;
  const reverseGeocode = createReverseGeocoder({
    fetchImpl: async (url, options) => {
      requests += 1;
      const requestUrl = new URL(url);
      assert.equal(requestUrl.hostname, "nominatim.openstreetmap.org");
      assert.equal(requestUrl.searchParams.get("lat"), "17.2");
      assert.equal(requestUrl.searchParams.get("lon"), "82.4");
      assert.equal(requestUrl.searchParams.get("accept-language"), "te");
      assert.equal(options.headers["Accept-Language"], "te,en;q=0.8");
      assert.match(options.headers["User-Agent"], /MANA-ALLURI-weather/);
      return {
        ok: true,
        status: 200,
        json: async () => ({
          place_id: 123,
          category: "place",
          type: "village",
          address: {
            village: "Rasapudipalem",
            state_district: "Alluri Sitharama Raju",
            state: "Andhra Pradesh",
            country: "India",
            country_code: "in",
          },
        }),
      };
    },
  });

  const first = await reverseGeocode(17.2, 82.4, "te");
  const cached = await reverseGeocode(17.2, 82.4, "te");
  assert.equal(first.name, "Rasapudipalem");
  assert.equal(first.countryCode, "IN");
  assert.equal(first.admin2, "Alluri Sitharama Raju");
  assert.equal(first.latitude, 17.2);
  assert.equal(first.longitude, 82.4);
  assert.deepEqual(cached, first);
  assert.equal(requests, 1);
});
