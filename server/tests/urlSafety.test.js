import test from "node:test";
import assert from "node:assert/strict";
import { resolveSafeHttpsUrl } from "../lib/urlSafety.js";

test("only public HTTPS URLs pass validation", async () => {
  await assert.rejects(resolveSafeHttpsUrl("http://example.com"), /Only public HTTPS/);
  await assert.rejects(resolveSafeHttpsUrl("https://localhost/path"), /Private network/);
  await assert.rejects(resolveSafeHttpsUrl("https://127.0.0.1/path"), /Private network/);
  await assert.rejects(resolveSafeHttpsUrl("https://user:pass@example.com"), /Only public HTTPS/);
});
