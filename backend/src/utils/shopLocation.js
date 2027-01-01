const HomeViewConfig = require("../models/HomeViewConfig");

/**
 * Drop 0,0 / junk GPS so quotes and maps do not pin the Atlantic. `limit` is the largest valid magnitude:
 * 90 for a latitude, 180 (the default) for a longitude.
 */
function cleanMapCoord(n, limit = 180) {
  if (n === null || n === undefined || n === "") return null;
  const v = Number(n);
  return Number.isFinite(v) && Math.abs(v) > 0.2 && Math.abs(v) <= limit ? v : null;
}

function asPlainAddress(value) {
  if (!value || typeof value !== "object") return {};
  if (typeof value.toObject === "function") {
    try {
      return value.toObject({ depopulate: true }) || {};
    } catch {
      // fall through
    }
  }
  return value;
}

/**
 * Plain address POJO for User.defaultAddress / order shipping merges.
 * Never spreads a Mongoose subdocument or raw client body — that can leave `$__` and
 * crash assign with `TypeError: val.toObject is not a function`.
 */
function sanitizeDefaultAddress(incoming, previous) {
  const src = asPlainAddress(incoming);
  const prev = asPlainAddress(previous);
  const text = (key) => {
    const raw = Object.prototype.hasOwnProperty.call(src, key) ? src[key] : prev[key];
    return String(raw ?? "").trim();
  };
  const latRaw = Object.prototype.hasOwnProperty.call(src, "latitude") ? src.latitude : prev.latitude;
  const lngRaw = Object.prototype.hasOwnProperty.call(src, "longitude") ? src.longitude : prev.longitude;
  return {
    addressType: text("addressType") || "Home",
    houseNumber: text("houseNumber"),
    line1: text("line1"),
    landmark: text("landmark"),
    city: text("city"),
    state: text("state"),
    postalCode: text("postalCode"),
    country: text("country"),
    latitude: cleanMapCoord(latRaw, 90),
    longitude: cleanMapCoord(lngRaw),
  };
}

function normalizeShopLocation(raw) {
  const shop = raw && typeof raw === "object" ? raw : {};
  return {
    name: String(shop.name || "Zeevan Shop").trim() || "Zeevan Shop",
    line1: String(shop.line1 || "").trim(),
    city: String(shop.city || "").trim(),
    state: String(shop.state || "").trim(),
    postalCode: String(shop.postalCode || "").trim(),
    latitude: cleanMapCoord(shop.latitude, 90),
    longitude: cleanMapCoord(shop.longitude),
  };
}

/** Shop / pickup pin from admin storefront settings — used on live order maps. */
async function getShopLocationPayload() {
  const config = await HomeViewConfig.findOne().lean();
  return normalizeShopLocation(config?.shopLocation);
}

module.exports = {
  getShopLocationPayload,
  normalizeShopLocation,
  cleanMapCoord,
  sanitizeDefaultAddress,
};
