import cron from "node-cron";
import https from "node:https";
import { isIP } from "node:net";
import { resolveSafeHttpsUrl } from "../lib/urlSafety.js";
import { AuditHistory, resourceModels } from "../models/index.js";

export function checkOfficialLink(urlValue) {
  return new Promise(async (resolve) => {
    let safe;
    try {
      safe = await resolveSafeHttpsUrl(urlValue);
    } catch (error) {
      resolve({ status: "Needs review", message: error.message });
      return;
    }

    const hostname = safe.url.hostname.replace(/^\[|\]$/g, "");
    const request = https.request(safe.url, {
      method: "HEAD",
      timeout: 8000,
      maxHeaderSize: 16 * 1024,
      maxRedirects: 0,
      servername: isIP(hostname) ? undefined : hostname,
      lookup: (_host, _options, callback) => callback(null, safe.address, safe.family),
    }, (response) => {
      const code = response.statusCode ?? 0;
      response.destroy();
      if (code >= 200 && code < 300) resolve({ status: "Reachable", message: `HTTP ${code}` });
      else if (code >= 300 && code < 400) resolve({ status: "Needs review", message: `Redirect response HTTP ${code}` });
      else resolve({ status: "Unreachable", message: `HTTP ${code}` });
    });
    request.on("timeout", () => request.destroy(new Error("Request timed out.")));
    request.on("error", (error) => resolve({ status: "Unreachable", message: error.message.slice(0, 160) }));
    request.end();
  });
}

export function startMaintenanceJobs({ enabled, logger = console }) {
  if (!enabled) return;

  cron.schedule("15 3 * * *", async () => {
    const now = new Date();
    for (const [resourceType, Model] of Object.entries(resourceModels)) {
      try {
        await Model.updateMany(
          { status: "Verified", $or: [{ deadline: { $lt: now } }, { lastDate: { $lt: now } }, { expiresAt: { $lt: now } }] },
          { $set: { status: "Expired" } },
        );
        const records = await Model.find({ status: "Verified", sourceLink: { $exists: true, $ne: "" } }).limit(500);
        for (const record of records) {
          const result = await checkOfficialLink(record.sourceLink);
          const before = record.toObject();
          record.linkCheckStatus = result.status;
          record.linkCheckMessage = result.message;
          record.linkCheckedAt = now;
          await record.save();
          await AuditHistory.create({
            actor: null,
            actorEmail: "system",
            action: "link_check",
            resourceType,
            resourceId: record.id,
            before: { linkCheckStatus: before.linkCheckStatus },
            after: { linkCheckStatus: result.status, linkCheckMessage: result.message },
          });
        }
      } catch (error) {
        logger.error(`Maintenance failed for ${resourceType}:`, error);
      }
    }
  }, { timezone: "UTC" });
}
