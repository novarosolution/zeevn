import { getApiBaseUrl } from "./apiBase";

const REQUEST_TIMEOUT_MS = 12_000;
// A sleeping Render instance can take over 50 seconds to respond.
const HEALTH_TIMEOUT_MS = 75_000;

function uniqueUrls(urls) {
  const seen = new Set();
  const out = [];
  for (const raw of urls) {
    const url = String(raw || "").trim().replace(/\/+$/, "");
    if (!url || seen.has(url)) continue;
    seen.add(url);
    out.push(url);
  }
  return out;
}

function isLanUrl(url) {
  try {
    const h = new URL(String(url)).hostname.toLowerCase();
    if (h === "localhost" || h === "127.0.0.1" || h === "0.0.0.0" || h === "10.0.2.2") return true;
    if (/^192\.168\.\d+\.\d+$/.test(h) || /^10\.\d+\.\d+\.\d+$/.test(h)) return true;
    if (/^172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+$/.test(h)) return true;
    return false;
  } catch {
    return false;
  }
}

/** Only use origins from the running build, never an old deployment saved on the device. */
export function getApiEndpointCandidates() {
  const configured = getApiBaseUrl();
  // A locally configured API must not retry a cart or account request on the live shop.
  if (isLanUrl(configured)) return [configured];
  const envFallback = String(process.env.EXPO_PUBLIC_API_URL_FALLBACK || "").trim();
  const fallback = /^https:\/\//i.test(envFallback) && !isLanUrl(envFallback) ? envFallback : null;
  return uniqueUrls([configured, fallback]);
}

async function fetchWithTimeout(url, options = {}, timeoutMs = REQUEST_TIMEOUT_MS) {
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller
    ? setTimeout(() => {
        controller.abort();
      }, timeoutMs)
    : null;
  try {
    return await fetch(url, {
      ...options,
      signal: controller?.signal,
    });
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/** Fail over reads only. A timeout cannot tell us whether a payment or order was already saved. */
export async function fetchBalanced(path, options = {}, { timeoutMs, accept5xx = false } = {}) {
  const relativePath = String(path || "");
  const isAbsolute = /^https?:\/\//i.test(relativePath);
  const readOnly = /^(GET|HEAD)$/i.test(options.method || "GET");
  const origins = getApiEndpointCandidates();
  const candidates = readOnly && !isAbsolute ? origins : origins.slice(0, 1);

  let lastError = null;
  for (const base of candidates) {
    const url = isAbsolute
      ? relativePath
      : relativePath === "/"
        ? `${base.replace(/\/api\/?$/i, "")}/`
        : `${base}${relativePath}`;
    try {
      const coldRead = readOnly && !isLanUrl(base) &&
        (base === "https://zeevn.onrender.com" || (candidates.length === 1 && base.endsWith("/aws")));
      const response = await fetchWithTimeout(url, options, timeoutMs ?? (coldRead ? HEALTH_TIMEOUT_MS : REQUEST_TIMEOUT_MS));
      if (response.ok || response.status < 500 || (accept5xx && response.status === 503)) {
        return response;
      }
      lastError = new Error(`Request failed (${response.status}).`);
    } catch (err) {
      lastError = err instanceof Error ? err : new Error("Network request failed.");
    }
  }

  throw lastError || new Error("All API endpoints are unreachable.");
}

/** Warm the shop API before the first catalog request. */
export async function warmApiEndpoints() {
  const candidates = getApiEndpointCandidates();
  const probes = candidates.map(async (base) => {
    try {
      const response = await fetchWithTimeout(`${base.replace(/\/api\/?$/i, "")}/health`, { method: "GET" }, HEALTH_TIMEOUT_MS);
      const data = await response.json().catch(() => ({}));
      if (response.ok && data?.ok) {
        return base;
      }
    } catch {
      // try next
    }
    return null;
  });
  const results = await Promise.all(probes);
  return results.find(Boolean);
}
