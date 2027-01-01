import { ZEEVAN_PRODUCT_LINES, matchProductLine } from "../content/zeevanCatalogContent.js";
import { isProductHomeVisible, isProductPurchasable } from "./productAvailability.js";
import { getShopPackResults } from "./shopFilters.js";

export const HOME_PAGE_SIZE = 4;
const PRIME = "Prime Products";

// Input is the ordered Home catalog. Mirror the admin desk's prime-first section list.
export function homeGroups(products, config = {}) {
  const groups = new Map();
  const primeTitle = String(config.primeSectionTitle || "").trim();
  for (const product of products) {
    if (!product || !isProductHomeVisible(product)) continue;
    const key = String(product.homeSection || "").trim() || PRIME;
    if (key === PRIME ? config.showPrimeSection === false : config.showHomeSections === false) continue;
    if (!groups.has(key)) {
      const defaultTitle = product.isLocalDemo ? "Our products" : "Pantry essentials";
      const title = key !== PRIME ? key : (primeTitle && primeTitle !== PRIME ? primeTitle : defaultTitle);
      groups.set(key, { key, title, products: [] });
    }
    groups.get(key).products.push(product);
  }
  return [...groups.values()].sort((a, b) => {
    if (a.key === PRIME) return -1;
    if (b.key === PRIME) return 1;
    return a.key.localeCompare(b.key, "en", { sensitivity: "base" });
  });
}

// Keep the admin order. A category filter should never bring back an item hidden on Home.
export function homeShelf(products, selectedLine, allowFilters = true) {
  const featured = products.filter((product) => product && isProductHomeVisible(product));
  const matches = allowFilters && featured.length > HOME_PAGE_SIZE
    ? ZEEVAN_PRODUCT_LINES.filter(({ key }) => featured.some((p) => matchProductLine(p, key)))
    : [];
  const lines = matches.length === 1 && featured.every(p => matchProductLine(p, matches[0].key)) ? [] : matches;
  const active = lines.find(({ key }) => key === selectedLine);
  const results = getShopPackResults(featured, { pill: active?.shopPill });
  return { lines, active, results };
}

// Use the category link for recipes. A single featured item may not be the entire range.
export function recipeCollection(products, lineKey) {
  const line = ZEEVAN_PRODUCT_LINES.find(({ key }) => key === lineKey);
  return line && products.some((p) => isProductHomeVisible(p) && isProductPurchasable(p) && matchProductLine(p, lineKey))
    ? line.shopPill : null;
}

// An empty list is an intentional admin setting. Reserve the defaults for a missing response.
export function homeQuestions(data, fallback) {
  const list = Array.isArray(data) ? data : data?.faqs;
  if (!Array.isArray(list)) return fallback;
  const unique = new Map();
  for (const row of list) {
    const q = typeof row?.q === "string" ? row.q.trim() : "";
    const a = typeof row?.a === "string" ? row.a.trim() : "";
    const key = q.toLowerCase();
    if (row?.enabled === false || !q || !a || unique.has(key)) continue;
    unique.set(key, { q, a });
    if (unique.size === 5) break;
  }
  return [...unique.values()];
}

// Public product documents already include reviews. Keep personal identifiers and
// demo quotes out of the live home page, and let the latest comments speak first.
export function homeReviews(products) {
  const comments = [];
  for (const product of products) {
    if (!isProductHomeVisible(product) || product.isLocalDemo || !Array.isArray(product.reviews)) continue;
    for (const review of product.reviews) {
      const quote = typeof review?.comment === "string" ? review.comment.trim() : "";
      const rating = Number(review?.rating);
      if (!quote || !Number.isInteger(rating) || rating < 1 || rating > 5) continue;
      const parts = String(review.userName || "").trim().split(/\s+/);
      const first = parts[0] && !/[@0-9]/.test(parts[0]) ? parts[0] : "Customer";
      const last = parts.length > 1 && first !== "Customer" ? " " + parts.at(-1)[0] + "." : "";
      comments.push({
        key: product.id + "-" + (review._id || comments.length),
        name: first + last,
        productName: product.name,
        quote,
        rating,
        time: Date.parse(review.updatedAt || review.createdAt) || 0,
      });
    }
  }
  return comments.sort((a, b) => b.time - a.time).slice(0, 4);
}
