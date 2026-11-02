import { PRODUCT_SCREEN } from "../content/appContent";
import {
  getProductLinePageContent,
  getProductPageGlobalContent,
  resolveProductLineFromProduct,
} from "../content/productPageContent";

function pickString(productVal, fallback = "") {
  const v = String(productVal ?? "").trim();
  return v || fallback;
}

function pickArray(productArr, fallbackArr = []) {
  if (Array.isArray(productArr) && productArr.length) return productArr;
  return fallbackArr;
}

function normalizeCopy(value) {
  return String(value ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

function mapUspsToFeatures(usps = []) {
  return usps.slice(0, 4).map((usp) => ({
    icon: String(usp?.icon || "sparkles-outline").trim() || "sparkles-outline",
    title: String(usp?.title || "").trim(),
    subtitle: String(usp?.description || "").trim(),
  }));
}

function hasNutritionData(nutrition) {
  if (!nutrition) return false;
  return Boolean(
    nutrition.rows?.length ||
      nutrition.cardTitle ||
      nutrition.cardBody ||
      nutrition.cardFooter ||
      nutrition.title
  );
}

function buildSpecs(product, lineDefaults) {
  const pack = pickString(product?.unit);
  const rows = [];
  if (pack) rows.push({ key: "pack", label: "Pack", value: pack });
  for (const row of lineDefaults?.specs || []) {
    const value = pickString(row?.value);
    if (value) rows.push({ key: row.key, label: row.label, value });
  }
  return rows;
}

/**
 * Merge product DB fields with Zeevan line defaults (ghee, tel, masala, honey).
 * Product/admin values always win when present.
 */
export function resolveProductPageContent(product, { shelfMatch = false, lineKey: lineKeyOverride } = {}) {
  const detectedLine = lineKeyOverride || resolveProductLineFromProduct(product);
  const lineDefaults =
    getProductLinePageContent(detectedLine) ||
    (shelfMatch ? getProductLinePageContent("ghee") : null);
  const global = getProductPageGlobalContent();
  const ui = global.ui;
  const description = String(product?.description ?? "").trim();

  const trustChips = pickArray(product?.trustChips, lineDefaults?.trustChips || []);
  const highlights = pickArray(product?.highlights, lineDefaults?.highlights || []);

  const delivery =
    product?.deliveryTitle || product?.deliveryBody
      ? {
          title: pickString(product.deliveryTitle, "Delivery"),
          body: pickString(product.deliveryBody),
        }
      : lineDefaults?.delivery ||
        (product?.eta ? { title: "Delivery", body: String(product.eta) } : null);

  const storyLegend = pickString(product?.storyLegend, lineDefaults?.legacy?.legend || "");
  const story = {
    kick: pickString(product?.storyKick, lineDefaults?.legacy?.kick || PRODUCT_SCREEN.storyOverline),
    title: pickString(product?.storyTitle, lineDefaults?.legacy?.title || PRODUCT_SCREEN.storyTitle),
    legend: storyLegend,
  };
  const showStoryLegend =
    Boolean(storyLegend) && normalizeCopy(storyLegend) !== normalizeCopy(description);

  const usps = Array.isArray(product?.usps) ? product.usps.filter(Boolean) : [];
  const featureCards = usps.length >= 1 ? mapUspsToFeatures(usps) : [];

  const nutritionRaw = product?.nutrition;
  const nutrition = hasNutritionData(nutritionRaw)
    ? {
        kick: pickString(nutritionRaw.kick, lineDefaults?.nutrition?.kick || "Nutrition"),
        title: pickString(nutritionRaw.title, lineDefaults?.nutrition?.title || "Nutritional Facts"),
        tableHead: pickString(nutritionRaw.tableHead, lineDefaults?.nutrition?.tableHead || "Per 100 g"),
        tableSub: pickString(nutritionRaw.tableSub, lineDefaults?.nutrition?.tableSub || ""),
        rows: pickArray(nutritionRaw.rows, lineDefaults?.nutrition?.rows || []),
        card: null,
      }
    : lineDefaults?.nutrition
      ? {
          kick: lineDefaults.nutrition.kick,
          title: lineDefaults.nutrition.title,
          tableHead: lineDefaults.nutrition.tableHead,
          tableSub: lineDefaults.nutrition.tableSub,
          rows: lineDefaults.nutrition.rows,
          card: null,
        }
      : null;

  const reviewsSection = {
    kick: pickString(product?.reviewsKick, lineDefaults?.reviewsKick || PRODUCT_SCREEN.reviewsOverline),
    title: pickString(product?.reviewsTitle, lineDefaults?.reviewsTitle || PRODUCT_SCREEN.reviewsTitle),
  };

  const eyebrow = pickString(
    product?.pageEyebrow,
    lineDefaults?.eyebrow || product?.badgeText || product?.category || PRODUCT_SCREEN.categoryFallback
  );

  const usageRituals = pickArray(product?.usageRituals, []);
  const processSteps = pickArray(product?.processSteps, []);
  const processTitle = pickString(product?.processTitle, "");
  const highlightQuote = pickString(product?.highlightQuote, "");

  const specs = buildSpecs(product, lineDefaults);

  const hasDbStory =
    product?.storyKick ||
    product?.storyTitle ||
    product?.storyLegend ||
    product?.highlightQuote ||
    product?.lifestyleImage ||
    product?.usageRituals?.length ||
    product?.usps?.length;

  const showStorySection = Boolean(hasDbStory);

  const showRichExtras = Boolean(
    highlightQuote ||
    processSteps.length ||
    usageRituals.length ||
    product?.lifestyleImage ||
    (product?.richProductPage && (product?.highlightQuote || product?.processSteps?.length))
  );

  return {
    lineKey: detectedLine,
    ui,
    eyebrow,
    lead: description,
    trustChips,
    highlights,
    delivery,
    story,
    showStoryLegend,
    featureCards,
    nutrition,
    reviewsSection,
    showStorySection,
    showNutritionSection: Boolean(nutrition),
    usageRituals,
    processSteps,
    processTitle,
    highlightQuote,
    ingredients: null,
    storage: null,
    shipping: null,
    whyZeevan: null,
    faq: [],
    specs,
    showRichExtras,
    showSpecs: specs.length > 0,
    showIngredients: false,
    showStorage: false,
    showShipping: false,
    showWhyZeevan: false,
    showFaq: false,
  };
}
