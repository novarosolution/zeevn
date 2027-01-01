import { Platform } from "react-native";
import { plainOilWord, plainProductName } from "../utils/displayText";
import { getApiBaseUrl } from "./apiBase";
import { apiGet, apiPost } from "./apiClient";
import { parseCatalogBoolean } from "../utils/catalogBoolean";
import { normalizeHeroSubtitle, normalizeHeroTitle } from "../utils/homeMarketingCopy";
import {
  normalizeAboutSection,
  normalizeCommunitySection,
  normalizeCompareSection,
  normalizeProcessSection,
  normalizeHeroSlides,
} from "../utils/homeViewMedia";

import { readCatalogDiskCache, writeCatalogDiskCache } from "../utils/catalogDiskCache";
import { getProductPackagingImageUri } from "../content/productPackagingImages";

const publicApi = { auth: false };

const PRODUCTS_CACHE_TTL_MS = 5 * 60 * 1000;
let productsCache = {
  data: null,
  fetchedAt: 0,
  promise: null,
};

let homeViewCache = {
  data: null,
  fetchedAt: 0,
  promise: null,
};

const HOME_VIEW_CACHE_TTL_MS = 5 * 60 * 1000;

export function normalizeProduct(raw) {
  const packagingUri = getProductPackagingImageUri(raw);
  const apiPrimary =
    raw.image || (Array.isArray(raw.images) && raw.images.length ? raw.images[0] : "");
  const primaryImage = packagingUri || apiPrimary;

  const priceNum = Number(raw.price);
  const price = Number.isFinite(priceNum) && priceNum >= 0 ? priceNum : 0;

  const mrpNum = Number(raw.mrp);
  const mrp =
    Number.isFinite(mrpNum) && mrpNum > 0 ? mrpNum : null;

  const id = raw._id ?? raw.id;
  const name = plainProductName(String(raw.name ?? "").trim()) || "Untitled product";
  const description = plainOilWord(String(raw.description ?? "").trim());
  const unit = String(raw.unit ?? "").trim() || "1 pc";

  const variants = Array.isArray(raw.variants)
    ? raw.variants
        .map((v) => ({
          label: String(v?.label ?? "").trim(),
          price: Math.max(0, Number(v?.price) || 0),
          tag: String(v?.tag ?? "").trim(),
        }))
        .filter((v) => v.label && Number.isFinite(v.price))
    : [];

  const trustChips = Array.isArray(raw.trustChips)
    ? raw.trustChips
        .map((b) => ({
          icon: String(b?.icon ?? "checkmark-circle-outline").trim() || "checkmark-circle-outline",
          label: String(b?.label ?? "").trim(),
        }))
        .filter((b) => b.label)
    : [];

  const highlights = Array.isArray(raw.highlights)
    ? raw.highlights.map((s) => String(s ?? "").trim()).filter(Boolean)
    : [];

  const nutritionRaw = raw.nutrition && typeof raw.nutrition === "object" ? raw.nutrition : {};
  const nutritionRows = Array.isArray(nutritionRaw.rows)
    ? nutritionRaw.rows
        .map((r) => ({
          label: String(r?.label ?? "").trim(),
          value: String(r?.value ?? "").trim(),
        }))
        .filter((r) => r.label && r.value)
    : [];
  const nutritionCardTags = Array.isArray(nutritionRaw.cardTags)
    ? nutritionRaw.cardTags.map((t) => String(t ?? "").trim()).filter(Boolean)
    : [];

  const usps = Array.isArray(raw.usps)
    ? raw.usps
        .map((b) => ({
          icon: String(b?.icon ?? "checkmark-circle-outline").trim() || "checkmark-circle-outline",
          title: String(b?.title ?? "").trim(),
          description: String(b?.description ?? "").trim(),
        }))
        .filter((b) => b.title || b.description)
    : [];

  const usageRituals = Array.isArray(raw.usageRituals)
    ? raw.usageRituals
        .map((b) => ({
          icon: String(b?.icon ?? "sunny-outline").trim() || "sunny-outline",
          title: String(b?.title ?? "").trim(),
          description: String(b?.description ?? "").trim(),
        }))
        .filter((b) => b.title || b.description)
    : [];

  const processSteps = Array.isArray(raw.processSteps)
    ? raw.processSteps.map((s) => String(s ?? "").trim()).filter(Boolean)
    : [];

  const ratingAvg = Number(raw.ratingAverage);
  const reviewCt = Number(raw.reviewCount);

  return {
    ...raw,
    id,
    name,
    description,
    price,
    mrp,
    image: primaryImage,
    images: packagingUri
      ? Platform.OS === "web" && Array.isArray(raw.images)
        ? [...new Set([packagingUri, ...raw.images.slice(1).filter(Boolean)])]
        : [packagingUri]
      : Array.isArray(raw.images) && raw.images.length
        ? raw.images
        : primaryImage
          ? [primaryImage]
          : [],
    lifestyleImage: packagingUri && Platform.OS !== "web"
      ? packagingUri
      : String(raw.lifestyleImage ?? "").trim(),
    category: plainOilWord(String(raw.category ?? "").trim()) || "General",
    homeSection: String(raw.homeSection ?? "").trim() || "Prime Products",
    productType: plainOilWord(String(raw.productType ?? raw.category ?? "").trim()) || "General",
    showOnHome: raw.showOnHome !== false,
    isPublished: raw.isPublished !== false,
    homeOrder: Number.isFinite(Number(raw.homeOrder)) ? Number(raw.homeOrder) : 0,
    brand: String(raw.brand ?? "").trim(),
    sku: String(raw.sku ?? "").trim(),
    unit,
    eta: raw.eta ? String(raw.eta).trim() : "",
    isSpecial: parseCatalogBoolean(raw.isSpecial, false),
    comingSoon: parseCatalogBoolean(raw.comingSoon, false),
    comingSoonNote: String(raw.comingSoonNote ?? "").trim(),
    inStock: raw.inStock !== false,
    stockQty: Number.isFinite(Number(raw.stockQty)) ? Math.max(0, Number(raw.stockQty)) : 0,
    stockCounter: Number.isFinite(Number(raw.stockCounter)) ? Math.max(0, Number(raw.stockCounter)) : 0,
    ratingAverage: Number.isFinite(ratingAvg) ? Math.min(5, Math.max(0, ratingAvg)) : 0,
    reviewCount: Number.isFinite(reviewCt) ? Math.max(0, Math.floor(reviewCt)) : 0,
    badgeText: String(raw.badgeText ?? "").trim(),
    variants,
    usps,
    processTitle: String(raw.processTitle ?? "").trim(),
    processSteps,
    highlightQuote: String(raw.highlightQuote ?? "").trim(),
    usageRituals,
    richProductPage: raw.richProductPage === true,
    pageEyebrow: String(raw.pageEyebrow ?? "").trim(),
    trustChips,
    highlights,
    deliveryTitle: String(raw.deliveryTitle ?? "").trim(),
    deliveryBody: String(raw.deliveryBody ?? "").trim(),
    storyKick: String(raw.storyKick ?? "").trim(),
    storyTitle: String(raw.storyTitle ?? "").trim(),
    storyLegend: String(raw.storyLegend ?? "").trim(),
    reviewsKick: String(raw.reviewsKick ?? "").trim(),
    reviewsTitle: String(raw.reviewsTitle ?? "").trim(),
    nutrition: {
      kick: String(nutritionRaw.kick ?? "").trim(),
      title: String(nutritionRaw.title ?? "").trim(),
      tableHead: String(nutritionRaw.tableHead ?? "").trim(),
      tableSub: String(nutritionRaw.tableSub ?? "").trim(),
      rows: nutritionRows,
      cardTitle: String(nutritionRaw.cardTitle ?? "").trim(),
      cardBody: String(nutritionRaw.cardBody ?? "").trim(),
      cardTags: nutritionCardTags,
      cardFooter: String(nutritionRaw.cardFooter ?? "").trim(),
    },
  };
}

// Never mix example records into the API, the disk cache, or a published build.
export function isLocalWebPreview() {
  if (typeof __DEV__ === "undefined" || !__DEV__ || Platform.OS !== "web" || typeof window === "undefined") return false;
  const loopback = ["localhost", "127.0.0.1", "[::1]"];
  return loopback.includes(window.location.hostname) && loopback.includes(new URL(getApiBaseUrl()).hostname);
}

export async function getProducts(options = {}) {
  const list = await loadCatalog(options);
  if (typeof __DEV__ !== "undefined" && __DEV__ && !list.length && isLocalWebPreview()) {
    return require("../content/localDemoProducts").LOCAL_DEMO_PRODUCTS.map(normalizeProduct);
  }
  return list;
}

async function loadCatalog({ preferCache = false, force = false } = {}) {
  const now = Date.now();
  if (!force && productsCache.data && (productsCache.data.length || !isLocalWebPreview()) && now - productsCache.fetchedAt < PRODUCTS_CACHE_TTL_MS) {
    return productsCache.data;
  }
  if (!force && preferCache && productsCache.data?.length) {
    refreshProductsInBackground();
    return productsCache.data;
  }
  if (productsCache.promise) {
    return productsCache.promise;
  }

  // Keep a single in-flight request for home, shop and the idle prefetch.
  // All callers receive the same fallback if the network is offline.
  const cache = productsCache;
  cache.promise = (async () => {
    try {
      const data = await apiGet("/products", publicApi);
      if (!Array.isArray(data)) throw new Error("Invalid catalog response");
      const list = data.map(normalizeProduct);
      if (productsCache === cache) {
        cache.data = list;
        cache.fetchedAt = Date.now();
        writeCatalogDiskCache({ products: list, homeView: homeViewCache.data }).catch(() => {});
      }
      return list;
    } catch (error) {
      if (cache.data?.length) return cache.data;
      const disk = await readCatalogDiskCache();
      if (!disk?.products?.length) throw error;
      cache.data = disk.products.map(normalizeProduct);
      cache.fetchedAt = disk.savedAt;
      return cache.data;
    } finally {
      cache.promise = null;
    }
  })();
  return cache.promise;
}

function refreshProductsInBackground() {
  if (!productsCache.promise) getProducts().catch(() => {});
}

export async function hydrateCatalogFromDisk() {
  const disk = await readCatalogDiskCache();
  if (!disk?.products?.length) return null;
  if (!productsCache.data || productsCache.fetchedAt < disk.savedAt) {
    productsCache.data = disk.products.map(normalizeProduct);
    productsCache.fetchedAt = disk.savedAt;
  }
  if (disk.homeView && !homeViewCache.data) {
    homeViewCache.data = normalizeHomeViewConfig(disk.homeView);
    homeViewCache.fetchedAt = disk.savedAt;
  }
  return { products: productsCache.data, homeView: homeViewCache.data };
}

export function prefetchCatalogData() {
  if (Platform.OS !== "web") {
    return getProducts({ preferCache: true }).catch(() => []);
  }
  return Promise.all([getProducts().catch(() => []), getHomeViewConfig().catch(() => null)]);
}

export function invalidateProductsCache() {
  productsCache = {
    data: null,
    fetchedAt: 0,
    promise: null,
  };
  homeViewCache = {
    data: null,
    fetchedAt: 0,
    promise: null,
  };
}

export async function getProductById(id, { fresh = false } = {}) {
  const key = String(id || "").trim();
  if (!key) return null;

  if (key.startsWith("demo-") && isLocalWebPreview()) {
    return (await getProducts()).find((item) => item.id === key && item.isLocalDemo) || null;
  }

  if (!fresh) {
    const allProducts = await getProducts();
    const cached = allProducts.find((item) => String(item.id) === key);
    if (cached) return cached;
  }

  try {
    const data = await apiGet(`/products/${encodeURIComponent(key)}`, publicApi);
    if (!data) return null;
    return normalizeProduct(data);
  } catch {
    const allProducts = await getProducts();
    return allProducts.find((item) => String(item.id) === key) || null;
  }
}

export async function getProductReviews(productId) {
  const data = await apiGet(`/products/${productId}/reviews`, publicApi);
  return {
    ratingAverage: Number(data.ratingAverage || 0),
    reviewCount: Number(data.reviewCount || 0),
    reviews: Array.isArray(data.reviews) ? data.reviews : [],
  };
}

export async function submitProductReview(_token, productId, payload) {
  const data = await apiPost(`/products/${productId}/reviews`, payload);
  return {
    ratingAverage: Number(data.ratingAverage || 0),
    reviewCount: Number(data.reviewCount || 0),
    reviews: Array.isArray(data.reviews) ? data.reviews : [],
  };
}

export const DEFAULT_HOME_VIEW_CONFIG = {
  heroTitle: "",
  heroSubtitle: "",
  primeSectionTitle: "",
  productTypeTitle: "",
  showPrimeSection: true,
  showHomeSections: true,
  showProductTypeSections: true,
  productCardStyle: "compact",
  /** "" = auto (follow the app's festival calendar). */
  festivalKey: "",
  heroSlides: [],
  aboutSection: normalizeAboutSection(null),
  communitySection: normalizeCommunitySection(null),
  compareSection: normalizeCompareSection(null),
  processSection: normalizeProcessSection(null),
};

function normalizeHomeViewConfig(data) {
  const heroTitle = normalizeHeroTitle(String(data?.heroTitle ?? "").trim());
  const heroSubtitle = normalizeHeroSubtitle(String(data?.heroSubtitle ?? "").trim());
  return {
    heroTitle,
    heroSubtitle,
    primeSectionTitle: String(data?.primeSectionTitle ?? "").trim(),
    productTypeTitle: String(data?.productTypeTitle ?? "").trim(),
    showPrimeSection: data?.showPrimeSection !== false,
    showHomeSections: data?.showHomeSections !== false,
    showProductTypeSections: data?.showProductTypeSections !== false,
    productCardStyle: data?.productCardStyle === "comfortable" ? "comfortable" : "compact",
    // Unknown keys are ignored by `resolveFestivalTheme`, so they behave like auto.
    festivalKey: String(data?.festivalKey ?? "").trim().toLowerCase(),
    heroSlides: normalizeHeroSlides(data?.heroSlides),
    aboutSection: normalizeAboutSection(data?.aboutSection),
    communitySection: normalizeCommunitySection(data?.communitySection),
    compareSection: normalizeCompareSection(data?.compareSection),
    processSection: normalizeProcessSection(data?.processSection),
  };
}

/**
 * Customer home config from MongoDB — always returns usable defaults when API is unavailable.
 * `force` skips the in-memory TTL (pull-to-refresh) so admin changes such as the festival look show at once.
 */
export async function getHomeViewConfig({ preferCache = false, force = false } = {}) {
  const now = Date.now();
  if (!force && homeViewCache.data && now - homeViewCache.fetchedAt < HOME_VIEW_CACHE_TTL_MS) {
    return homeViewCache.data;
  }
  if (!force && preferCache && homeViewCache.data) {
    refreshHomeViewInBackground();
    return homeViewCache.data;
  }
  if (homeViewCache.promise) {
    return homeViewCache.promise;
  }

  homeViewCache.promise = (async () => {
    try {
      const data = await apiGet("/home-view", publicApi);
      const normalized = normalizeHomeViewConfig(data);
      homeViewCache = {
        data: normalized,
        fetchedAt: Date.now(),
        promise: null,
      };
      writeCatalogDiskCache({
        products: productsCache.data,
        homeView: normalized,
        // A layout refresh must not extend the lifetime of stale stock and prices.
        savedAt: productsCache.fetchedAt,
      }).catch(() => {});
      return normalized;
    } catch {
      homeViewCache.promise = null;
      if (homeViewCache.data) return homeViewCache.data;
      const disk = await readCatalogDiskCache();
      if (disk?.homeView) {
        const normalized = normalizeHomeViewConfig(disk.homeView);
        homeViewCache = {
          data: normalized,
          fetchedAt: disk.savedAt || Date.now(),
          promise: null,
        };
        return normalized;
      }
      return { ...DEFAULT_HOME_VIEW_CONFIG };
    }
  })();

  try {
    return await homeViewCache.promise;
  } finally {
    homeViewCache.promise = null;
  }
}

function refreshHomeViewInBackground() {
  if (homeViewCache.promise) return;
  homeViewCache.promise = getHomeViewConfig().finally(() => {
    homeViewCache.promise = null;
  });
}
