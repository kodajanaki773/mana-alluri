import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

function isPublicAddress(address) {
  const version = isIP(address);
  if (version === 4) {
    const octets = address.split(".").map(Number);
    const [a, b] = octets;
    return !(
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127) ||
      a >= 224
    );
  }

  if (version === 6) {
    const normalized = address.toLowerCase();
    return (
      normalized.startsWith("2") ||
      normalized.startsWith("3")
    ) && !normalized.startsWith("2001:db8:");
  }

  return false;
}

export async function resolveSafeHttpsUrl(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error("A valid HTTPS source URL is required.");
  }

  if (url.protocol !== "https:" || url.username || url.password || !url.hostname) {
    throw new Error("Only public HTTPS source URLs are allowed.");
  }

  const hostname = url.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (hostname === "localhost" || hostname.endsWith(".localhost") || hostname.endsWith(".local")) {
    throw new Error("Private network URLs are not allowed.");
  }

  const addresses = isIP(hostname) ? [{ address: hostname }] : await lookup(hostname, { all: true });
  if (addresses.length === 0 || addresses.some(({ address }) => !isPublicAddress(address))) {
    throw new Error("Private network URLs are not allowed.");
  }

  return { url, address: addresses[0].address, family: isIP(addresses[0].address) };
}
