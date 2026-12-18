import test from "node:test";
import assert from "node:assert/strict";
import { get as httpGet } from "node:http";
import { createServer } from "node:http";
import { createApp } from "../app.js";
import { getOfficialDistrictNews, parseOfficialDistrictHomepage } from "../services/officialDistrictNews.js";

const districtHomeUrl = "https://allurisitharamaraju.ap.gov.in/";
const fetchedAt = new Date("2026-12-15T10:00:00.000Z");
const appConfig = {
  jwtSecret: "test-secret-that-is-long-enough-to-pass-config",
  tokenTtl: "15m",
  corsOrigin: "http://localhost:5173",
};

function panel(title, body) {
  return `<div class="vc_tta-panel"><h4><span class="vc_tta-title-text">${title}</span></h4><div class="vc_tta-panel-body">${body}</div></div>`;
}

test("official district parser extracts notices and rejects non-official links", () => {
  const homepage = [
    panel("Tenders", `
      <div><ul>
        <li><a href="/district-tender/" title="District tender notice"><div class="list-text">District tender notice</div></a></li>
        <li><a href="https://example.com/fake" title="Unverified external link">Ignore</a></li>
        <li><a href="relative-notice" title="Malformed relative link">Ignore</a></li>
      </ul></div>`),
    panel("Notification", `
      <div><ul>
        <li><a href="https://allurisitharamaraju.ap.gov.in/kgbv-recruitment/" title="KGBV recruitment merit list">Open notice</a></li>
      </ul></div>`),
  ].join("");

  const records = parseOfficialDistrictHomepage(homepage, fetchedAt);
  assert.equal(records.length, 2);
  assert.equal(records[0].kind, "Announcement");
  assert.equal(records[0].officialLink, `${districtHomeUrl}district-tender/`);
  assert.equal(records[0].sourceLink, districtHomeUrl);
  assert.equal(records[0].verifiedAt, fetchedAt.toISOString());
  assert.equal(records[1].kind, "Notification");
  assert.equal(records[1].category, "job");
  assert.equal(records[1].notificationType, "jobs");
  assert.ok(records.every((record) => record.origin === "officialDistrict" && record.status === "Verified"));
});

test("official district parser reports markup changes instead of returning an empty feed", () => {
  assert.throws(() => parseOfficialDistrictHomepage("<html><body>No data</body></html>"), /format has changed/i);
  assert.throws(() => parseOfficialDistrictHomepage(panel("Other", "<p>No updates</p>")), /no recognized news sections/i);
});

test("official district feed fetches only the official HTTPS homepage and caches the result", async () => {
  const originalFetch = globalThis.fetch;
  const homepage = panel("Tenders", '<a href="/notice/" title="Tender notice">Notice</a>')
    + panel("Notification", "<p>No post to display</p>");
  let fetchCount = 0;
  globalThis.fetch = async (url, options) => {
    fetchCount += 1;
    assert.equal(url, districtHomeUrl);
    assert.equal(options.headers.Accept, "text/html");
    return {
      ok: true,
      status: 200,
      url: districtHomeUrl,
      text: async () => homepage,
    };
  };

  try {
    const first = await getOfficialDistrictNews();
    const second = await getOfficialDistrictNews();
    assert.equal(fetchCount, 1);
    assert.equal(first.data.length, 1);
    assert.equal(second.lastUpdated, first.lastUpdated);
    assert.equal(second.stale, false);

    const server = createServer(createApp(appConfig));
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    try {
      const { status, headers, body } = await new Promise((resolve, reject) => {
        httpGet(`http://127.0.0.1:${server.address().port}/api/news-events/official-live`, (response) => {
          let text = "";
          response.setEncoding("utf8");
          response.on("data", (chunk) => { text += chunk; });
          response.on("end", () => resolve({
            status: response.statusCode,
            headers: response.headers,
            body: JSON.parse(text),
          }));
        }).on("error", reject);
      });
      assert.equal(status, 200);
      assert.equal(headers["cache-control"], "no-store");
      assert.equal(body.data[0].title, "Tender notice");
      assert.equal(body.data[0].officialLink, `${districtHomeUrl}notice/`);
    } finally {
      await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    }
  } finally {
    globalThis.fetch = originalFetch;
  }
});
