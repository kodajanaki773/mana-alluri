import { createHash } from "node:crypto";

const districtHomeUrl = "https://allurisitharamaraju.ap.gov.in/";
const districtHost = new URL(districtHomeUrl).hostname;
const cacheDurationMs = 60_000;
const maxHomepageBytes = 2_000_000;
const maxRecords = 50;
const acceptedSections = new Map([
  ["tenders", "Announcement"],
  ["notification", "Notification"],
  ["notifications", "Notification"],
]);

let cachedFeed = null;
let pendingFetch = null;

function decodeHtml(value) {
  const namedEntities = {
    amp: "&",
    apos: "'",
    gt: ">",
    lt: "<",
    nbsp: " ",
    quot: "\"",
  };
  return value.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (entity, value) => {
    if (value[0] !== "#") return namedEntities[value.toLowerCase()] ?? entity;
    const codePoint = value[1].toLowerCase() === "x"
      ? Number.parseInt(value.slice(2), 16)
      : Number.parseInt(value.slice(1), 10);
    if (!Number.isInteger(codePoint) || codePoint < 0 || codePoint > 0x10ffff) return entity;
    return String.fromCodePoint(codePoint);
  });
}

function plainText(value) {
  return decodeHtml(value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ")).trim();
}

function attributeValue(attributes, name) {
  const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = attributes.match(new RegExp(`\\b${escapedName}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  return match?.[1] ?? match?.[2] ?? match?.[3];
}

function extractBalancedDiv(html, openingTag) {
  const openingEnd = openingTag.index + openingTag[0].length;
  const divTags = /<\/?div\b[^>]*>/gi;
  divTags.lastIndex = openingEnd;
  let depth = 1;
  let match;
  while ((match = divTags.exec(html))) {
    if (match[0].startsWith("</")) depth -= 1;
    else if (!match[0].endsWith("/>")) depth += 1;
    if (depth === 0) return html.slice(openingEnd, match.index);
  }
  throw new Error("The official district update panel is incomplete.");
}

function classifyUpdate(title, kind) {
  const normalized = title.toLowerCase();
  if (/recruit|vacanc|merit list|employment|job/.test(normalized)) {
    return { category: "job", notificationType: kind === "Notification" ? "jobs" : undefined };
  }
  if (/school|student|scholarship|education|kgbv/.test(normalized)) {
    return { category: "education", notificationType: kind === "Notification" ? "education" : undefined };
  }
  if (/health|medical|ambulance|hospital|spectacle/.test(normalized)) {
    return { category: "health", notificationType: kind === "Notification" ? "healthCamps" : undefined };
  }
  if (/sports|tournament|athletic/.test(normalized)) {
    return { category: "sports", notificationType: kind === "Notification" ? "sports" : undefined };
  }
  return { category: "district", notificationType: kind === "Notification" ? "villageNotices" : undefined };
}

function parseSectionLinks(sectionHtml, sectionKind, fetchedAt) {
  const links = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
  const records = [];
  let match;
  while ((match = links.exec(sectionHtml)) && records.length < maxRecords) {
    const rawHref = decodeHtml(attributeValue(match[1], "href") ?? "").trim();
    const title = decodeHtml(attributeValue(match[1], "title") ?? plainText(match[2])).trim();
    if (!rawHref || !title || (!/^https:\/\//i.test(rawHref) && !rawHref.startsWith("/"))) continue;

    let officialUrl;
    try {
      officialUrl = new URL(rawHref, districtHomeUrl);
    } catch {
      continue;
    }
    if (officialUrl.protocol !== "https:" || officialUrl.hostname !== districtHost
      || officialUrl.username || officialUrl.password) continue;

    const classification = classifyUpdate(title, sectionKind);
    const id = `official-${createHash("sha256").update(officialUrl.href).digest("hex").slice(0, 20)}`;
    records.push({
      id,
      kind: sectionKind,
      title,
      category: classification.category,
      ...(classification.notificationType ? { notificationType: classification.notificationType } : {}),
      district: "Alluri Sitharama Raju",
      sourceName: "Alluri Sitharama Raju District Administration",
      sourceLink: districtHomeUrl,
      officialLink: officialUrl.href,
      verifiedAt: fetchedAt.toISOString(),
      status: "Verified",
      origin: "officialDistrict",
      featuredImage: null,
      images: [],
    });
  }
  return records;
}

export function parseOfficialDistrictHomepage(html, fetchedAt = new Date()) {
  if (typeof html !== "string" || !html.includes("vc_tta-title-text")) {
    throw new Error("The official district homepage format has changed.");
  }

  const divOpenings = /<div\b[^>]*\bclass=["']([^"']*)["'][^>]*>/gi;
  const titlePattern = /<span\b[^>]*class=["'][^"']*\bvc_tta-title-text\b[^"']*["'][^>]*>([\s\S]*?)<\/span>/i;
  const panelBodyPattern = /<div\b[^>]*class=["'][^"']*\bvc_tta-panel-body\b[^"']*["'][^>]*>/gi;
  const records = [];
  let foundSection = false;
  let opening;

  while ((opening = divOpenings.exec(html))) {
    if (!opening[1].split(/\s+/).includes("vc_tta-panel")) continue;
    const panelHtml = extractBalancedDiv(html, opening);
    const heading = panelHtml.match(titlePattern);
    if (!heading) continue;
    const sectionTitle = plainText(heading[1]).toLowerCase();
    const sectionKind = acceptedSections.get(sectionTitle);
    if (!sectionKind) continue;
    foundSection = true;

    panelBodyPattern.lastIndex = 0;
    const panelBody = panelBodyPattern.exec(panelHtml);
    if (!panelBody) {
      throw new Error(`The official district "${sectionTitle}" section could not be read.`);
    }

    const sectionHtml = extractBalancedDiv(panelHtml, panelBody);
    records.push(...parseSectionLinks(sectionHtml, sectionKind, fetchedAt));
  }

  if (!foundSection) throw new Error("The official district homepage has no recognized news sections.");
  const uniqueRecords = [...new Map(records.map((record) => [record.officialLink, record])).values()];
  return uniqueRecords.slice(0, maxRecords);
}

async function fetchOfficialDistrictFeed() {
  const response = await fetch(districtHomeUrl, {
    headers: { Accept: "text/html" },
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`The official district website returned HTTP ${response.status}.`);
  const finalUrl = new URL(response.url || districtHomeUrl);
  if (finalUrl.protocol !== "https:" || finalUrl.hostname !== districtHost) {
    throw new Error("The official district website redirected to an unexpected host.");
  }

  const html = await response.text();
  if (Buffer.byteLength(html, "utf8") > maxHomepageBytes) {
    throw new Error("The official district homepage exceeded the allowed size.");
  }

  const fetchedAt = new Date();
  return {
    data: parseOfficialDistrictHomepage(html, fetchedAt),
    lastUpdated: fetchedAt.toISOString(),
    sourceName: "Alluri Sitharama Raju District Administration",
    sourceLink: districtHomeUrl,
    stale: false,
  };
}

export async function getOfficialDistrictNews() {
  if (cachedFeed && Date.now() - Date.parse(cachedFeed.lastUpdated) < cacheDurationMs) return cachedFeed;
  if (pendingFetch) return pendingFetch;

  pendingFetch = fetchOfficialDistrictFeed()
    .then((feed) => {
      cachedFeed = feed;
      return feed;
    })
    .catch((error) => {
      if (cachedFeed) {
        return {
          ...cachedFeed,
          stale: true,
          refreshError: error instanceof Error ? error.message : "The official district website could not be refreshed.",
        };
      }
      throw error;
    })
    .finally(() => { pendingFetch = null; });

  return pendingFetch;
}
