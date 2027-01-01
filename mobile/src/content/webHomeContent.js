/**
 * Copy for the premium website Home (desktop + phone web). Product data, hero slides and festival copy still come from
 * the API / `appContent.js`; this file only holds the labels the 2026 redesign added.
 */
export const WEB_HOME_PREMIUM = {
  hero: {
    // Each pair forms a single line on compact phones.
    collections: {
      "hero-packaging": {
        badge: "Traditional Bilona",
        title: ["A2 Desi", "Cow Ghee"],
        subtitle: "Slow-churned in small batches. Rich and nutty on a warm roti.",
        cta: "Shop Ghee",
      },
      "hero-tel": {
        badge: "Cold pressed",
        title: ["Cooking", "Oils"],
        subtitle: "Mustard for a fragrant tadka. Groundnut for crisp pakoras.",
        cta: "Shop Oils",
      },
      "hero-masala": {
        badge: "Small batches",
        title: ["Fresh", "Masala"],
        subtitle: "Ground in small batches to bring out the colour and aroma of each spice.",
        cta: "Shop Masala",
      },
      "hero-honey": {
        badge: "Honey & turmeric",
        title: ["Haldar", "Honey"],
        subtitle: "Golden honey with a touch of turmeric. Stir a spoonful into warm milk.",
        cta: "Shop Honey",
      },
    },
    secondaryCta: "Our Story",
    eyebrowFallback: "Ghee · Oil · Masala · Honey",
  },
  lines: {
    eyebrow: "Shop by line",
    tileCta: "Shop now",
  },
  bestsellers: {
    eyebrow: "Most loved",
  },
  focus: {
    eyebrow: "Products in focus",
    cta: "Shop all",
  },
  card: {
    /** Add button label when the tile is too narrow for "Add to bag". */
    addShort: "Add",
  },
  comingSoon: {
    eyebrow: "Next in the pantry",
    title: "Coming soon",
  },
  quality: {
    eyebrow: "Quality, verified",
  },
  ingredients: {
    eyebrow: "Ingredient guide",
  },
  testimonials: {
    quoteLabel: "Verified customer",
  },
};
