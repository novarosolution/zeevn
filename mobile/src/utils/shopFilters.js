import { plainOilWord } from "./displayText.js";
import { formatINR } from "./currency.js";
import { matchProductLinePill } from "../content/zeevanCatalogContent.js";
import { SHOP_PRICE_PRESETS } from "../content/shopPageContent.js";
import { getShopCatalogProducts, isProductComingSoon } from "./productAvailability.js";

export { SHOP_PRICE_PRESETS };

/** Home / Figma labels → product `category` / `productType` values in the catalog. */
const CATEGORY_ALIASES = {
  home: ["home & kitchen", "home and kitchen", "home", "kitchen"],
  kitchen: ["home & kitchen", "kitchen", "home and kitchen"],
  wellness: ["wellness"],
  lifestyle: ["lifestyle"],
  accessories: ["accessories"],
  general: ["general"],
  ghee: ["ghee", "a2 ghee", "bilona"],
  tel: ["tel", "oil", "cooking oil"],
  oil: ["tel", "oil", "cooking oil"],
  masala: ["masala", "spice", "spices"],
  honey: ["honey", "haldar honey", "haldar"],
};

function normalizeCategoryLabel(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

export function getProductCategoryLabels(product) {
  const cat = String(product?.category || "").trim();
  const type = String(product?.productType || "").trim();
  return [...new Set([cat, type].filter(Boolean))];
}

/** Match selected shop categories (from chips / home deep links). */
export function matchShopCategories(product, selectedCategories = []) {
  if (!selectedCategories.length) return true;

  const productLabels = getProductCategoryLabels(product).map(normalizeCategoryLabel);
  if (!productLabels.length) return false;

  return selectedCategories.some((filter) => {
    const f = normalizeCategoryLabel(filter);
    if (!f) return true;

    if (productLabels.some((pl) => pl === f || pl.includes(f) || f.includes(pl))) {
      return true;
    }

    const aliases = CATEGORY_ALIASES[f] || [];
    return aliases.some((alias) => {
      const a = normalizeCategoryLabel(alias);
      return productLabels.some((pl) => pl === a || pl.includes(a) || a.includes(pl));
    });
  });
}

export function getProductRating(product) {
  const raw = product?.ratingAverage ?? product?.rating ?? product?.averageRating;
  const value = Number(raw);
  return Number.isFinite(value) ? value : 0;
}

export function getProductPrice(product) {
  // Filters and sorting use the same starting price as the product tile.
  const prices = Array.isArray(product?.variants)
    ? product.variants.map((v) => Number(v?.price)).filter((n) => Number.isFinite(n) && n >= 0)
    : [];
  const value = prices.length ? Math.min(...prices) : Number(product?.price);
  return Number.isFinite(value) && value >= 0 ? value : 0;
}

export function isProductOnSale(product) {
  const mrp = Number(product?.mrp);
  const price = getProductPrice(product);
  return Number.isFinite(mrp) && mrp > price;
}

export function isProductPremium(product) {
  return getProductPrice(product) >= 1500;
}

/** Catalog min/max for price slider labels. */
export function getCatalogPriceBounds(products = []) {
  const prices = (Array.isArray(products) ? products : [])
    .flatMap((p) => p?.variants?.length ? p.variants.map((v) => Number(v.price)) : [getProductPrice(p)])
    .filter((n) => Number.isFinite(n) && n > 0);
  if (!prices.length) {
    return { min: 500, max: 8000 };
  }
  const min = Math.floor(Math.min(...prices) / 100) * 100;
  const max = Math.ceil(Math.max(...prices) / 100) * 100;
  return { min: Math.max(0, min), max: Math.max(min + 100, max) };
}

export function pricePresetFromRange(minPrice, maxPrice) {
  const match = SHOP_PRICE_PRESETS.find(
    (p) => p.min === minPrice && p.max === maxPrice
  );
  return match?.id || (minPrice == null && maxPrice == null ? "any" : "custom");
}

export function rangeFromPricePreset(presetId) {
  const preset = SHOP_PRICE_PRESETS.find((p) => p.id === presetId);
  if (!preset) return { min: null, max: null };
  return { min: preset.min, max: preset.max };
}

export function formatPriceRangeLabel(minPrice, maxPrice) {
  if (minPrice == null && maxPrice == null) return "Any price";
  if (minPrice != null && maxPrice != null) {
    return `${formatINR(minPrice)} – ${formatINR(maxPrice)}`;
  }
  if (minPrice != null) return `${formatINR(minPrice)}+`;
  if (maxPrice != null) return `Under ${formatINR(maxPrice + 1)}`;
  return "Any price";
}

export function getPriceRangeFill(minPrice, maxPrice, bounds) {
  const floor = bounds?.min ?? 0;
  const ceil = bounds?.max ?? 8000;
  const span = Math.max(ceil - floor, 1);
  const lo = minPrice != null ? minPrice : floor;
  const hi = maxPrice != null ? maxPrice : ceil;
  const leftPct = Math.max(0, Math.min(100, ((lo - floor) / span) * 100));
  const rightPct = Math.max(leftPct + 4, Math.min(100, ((hi - floor) / span) * 100));
  return {
    leftPct,
    rightPct,
    left: `${leftPct}%`,
    width: `${Math.max(4, rightPct - leftPct)}%`,
  };
}

function matchPriceRange(product, minPrice, maxPrice) {
  const price = getProductPrice(product);
  if (minPrice != null && price < minPrice) return false;
  if (maxPrice != null && price > maxPrice) return false;
  return true;
}

function normalizeSearchText(value) {
  return plainOilWord(String(value || "").toLowerCase())
    .toLowerCase()
    .replace(/ઘી|घी/g, "ghee")
    .replace(/મધ|शहद/g, "honey")
    .replace(/મસાલા|मसाला/g, "masala")
    .replace(/(\d)\s+(?=(?:ml|kg|g|l)\b)/g, "$1")
    .trim();
}

/** Match words in any order, including pack sizes and local terms for oil. */
export function matchShopSearchQuery(product, query = "") {
  const q = normalizeSearchText(query);
  if (!q) return true;

  const tags = Array.isArray(product?.tags) ? product.tags : [];
  const fields = [
    product?.name,
    product?.description,
    product?.category,
    product?.productType,
    product?.sku,
    product?.unit,
    ...(Array.isArray(product?.variants) ? product.variants.map((v) => v?.label) : []),
    ...tags,
  ]
    .flatMap((value) => (Array.isArray(value) ? value : [value]))
    .filter(Boolean)
    .join(" ");
  const haystack = normalizeSearchText(fields);

  return q.split(/\s+/).every((token) => haystack.includes(token));
}

function getProductSortTime(product) {
  const raw = product?.createdAt ?? product?.updatedAt;
  const ts = raw ? Date.parse(String(raw)) : NaN;
  if (Number.isFinite(ts)) return ts;
  const order = Number(product?.homeOrder);
  if (Number.isFinite(order)) return order;
  return 0;
}

/** Search, price and sorting on the web apply to the same pack. Keep the
 * original catalogue object intact for product links and the shopping bag. */
export function getShopPackResults(products, filters = {}) {
  const { minPrice, maxPrice, searchQuery } = filters;
  const candidates = [];
  for (const product of getShopCatalogProducts(products)) {
    const variants = Array.isArray(product.variants) ? product.variants : [];
    const packs = variants.filter((pack) => {
      const choice = { ...product, variants: [pack], unit: pack.label };
      return matchPriceRange(choice, minPrice, maxPrice) && matchShopSearchQuery(choice, searchQuery);
    });
    if (variants.length && !packs.length) continue;
    packs.sort((a, b) => Number(a.price) - Number(b.price));
    candidates.push({ ...product, product, variants: packs });
  }
  return applyShopFilters(candidates, filters).map(({ product, variants }) => ({ product, packs: variants }));
}

/**
 * Apply shop catalog filters — shared by native + web `ShopScreen`.
 */
export function applyShopFilters(
  products,
  {
    categories = [],
    pill = "All",
    minRating = 0,
    minPrice = null,
    maxPrice = null,
    sortKey = "featured",
    searchQuery = "",
  } = {}
) {
  let list = getShopCatalogProducts(products);

  const trimmedQuery = String(searchQuery || "").trim();
  if (trimmedQuery) {
    list = list.filter((p) => matchShopSearchQuery(p, trimmedQuery));
  }

  if (categories.length) {
    list = list.filter((p) => matchShopCategories(p, categories));
  }

  if (pill === "Sale" || pill === "On sale") {
    list = list.filter(isProductOnSale);
  } else if (pill === "Premium") {
    list = list.filter(isProductPremium);
  } else if (pill === "Soon" || pill === "Coming soon") {
    list = list.filter(isProductComingSoon);
  } else if (pill === "New" || pill === "New in") {
    list = [...list].sort((a, b) => getProductSortTime(b) - getProductSortTime(a)).slice(0, 8);
  } else if (["Ghee", "Oil", "Tel", "Masala", "Honey"].includes(pill)) {
    list = list.filter((p) => matchProductLinePill(p, pill));
  }

  if (minRating >= 4) {
    list = list.filter((p) => getProductRating(p) >= 4);
  } else if (minRating >= 3) {
    list = list.filter((p) => getProductRating(p) >= 3);
  }

  if (minPrice != null || maxPrice != null) {
    list = list.filter((p) => matchPriceRange(p, minPrice, maxPrice));
  }

  if (sortKey === "price-asc") {
    list = [...list].sort((a, b) => getProductPrice(a) - getProductPrice(b));
  } else if (sortKey === "price-desc") {
    list = [...list].sort((a, b) => getProductPrice(b) - getProductPrice(a));
  } else if (sortKey === "newest") {
    list = [...list].sort((a, b) => getProductSortTime(b) - getProductSortTime(a));
  }

  return list;
}

export function hasActiveShopFilters({
  pill = "All",
  categories = [],
  minRating = 0,
  minPrice = null,
  maxPrice = null,
  sortKey = "featured",
  searchQuery = "",
} = {}) {
  return (
    pill !== "All" ||
    categories.length > 0 ||
    minRating > 0 ||
    minPrice != null ||
    maxPrice != null ||
    sortKey !== "featured" ||
    Boolean(String(searchQuery || "").trim())
  );
}

export { getHomeCatalogProducts } from "./productAvailability.js";

export function countShopFilterBadge({
  pill = "All",
  categories = [],
  minRating = 0,
  minPrice = null,
  maxPrice = null,
  sortKey = "featured",
  searchQuery = "",
} = {}) {
  let n = 0;
  if (pill !== "All") n += 1;
  n += categories.length;
  if (minRating > 0) n += 1;
  if (minPrice != null || maxPrice != null) n += 1;
  if (sortKey !== "featured") n += 1;
  if (String(searchQuery || "").trim()) n += 1;
  return n;
}

// Only compare a single, explicit weight or volume. Combos and counts have no
// reliable denominator and should keep the plain pack price.
export function packUnitPrice(price, size) {
  const match = String(size || "").trim().toLowerCase()
    .match(/^(\d+(?:\.\d+)?)\s*(ml|l|ltr|litre|liter|g|gm|kg)$/);
  if (!match || !Number.isFinite(price) || price <= 0) return "";
  const [, amount, unit] = match;
  const weight = ["g", "gm", "kg"].includes(unit);
  const units = Number(amount) * (["ml", "g", "gm"].includes(unit) ? 1 : 1000);
  if (!units || !Number.isFinite(units)) return "";
  const value = price * 100 / units;
  if (!Number.isFinite(value) || value < 0.01) return "";
  return "₹" + value.toLocaleString("en-IN", { maximumFractionDigits: 2 }) + " / 100 " + (weight ? "g" : "ml");
}
