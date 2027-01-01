const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { HOME_RECIPES } = require("../src/content/homeRecipes.js");
const { LOCAL_DEMO_PRODUCTS } = require("../src/content/localDemoProducts.js");
const { ZEEVAN_PRODUCT_LINES } = require("../src/content/zeevanCatalogContent.js");
const { getHomeCatalogProducts } = require("../src/utils/productAvailability.js");
const { homeGroups, homeQuestions, homeReviews, homeShelf, recipeCollection } = require("../src/utils/homeStorefront.js");
const { packUnitPrice } = require("../src/utils/shopFilters.js");

test("home sections follow the admin names, sort order and separate visibility settings", () => {
  const items = getHomeCatalogProducts([
    { id: "a", name: "Oil", homeSection: "Weekend", homeOrder: 3 },
    { id: "b", name: "Honey", homeSection: "Breakfast", homeOrder: 2 },
    { id: "c", name: "Ghee", homeSection: "Prime Products", homeOrder: 4 },
    { id: "d", name: "Masala", homeSection: " Weekend ", homeOrder: 1 },
    { id: "e", name: "Other", homeSection: " ", homeOrder: 0 },
    { id: "f", name: "Secret", homeSection: "Hidden", showOnHome: false },
  ]);
  const grouped = homeGroups(items, { primeSectionTitle: "Shop favourites" });
  assert.deepEqual(grouped.map(g => g.title), ["Shop favourites", "Breakfast", "Weekend"]);
  assert.deepEqual(grouped.map(g => g.products.map(p => p.id)), [["e", "c"], ["b"], ["d", "a"]]);
  assert.deepEqual(homeGroups(items, { showPrimeSection: false }).map(g => g.key), ["Breakfast", "Weekend"]);
  assert.deepEqual(homeGroups(items, { showHomeSections: false }).map(g => g.key), ["Prime Products"]);
  assert.deepEqual(homeGroups(items, { showPrimeSection: false, showHomeSections: false }), []);
  assert.equal(homeGroups(LOCAL_DEMO_PRODUCTS)[0].title, "Our products");
});

test("featured packs respect the home order, visibility and starting price", () => {
  const products = [
    ...LOCAL_DEMO_PRODUCTS,
    { id: "first", category: "Oil", name: "Groundnut oil", price: 240, homeOrder: -2, stockQty: 1 },
    { id: "private", category: "Oil", showOnHome: false, price: 3 },
    { id: "draft", category: "Oil", isPublished: false, price: 4 },
  ];
  const before = JSON.stringify(products);
  const featured = getHomeCatalogProducts(products);
  const { lines, results } = homeShelf(featured);
  assert.equal(lines.length, 4);
  assert.equal(results.length, 5);
  assert.equal(results[0].product.id, "first");
  assert.deepEqual(results[1].packs.map(p => p.price), [600, 1150]);
  assert.deepEqual(homeShelf(products, "tel").results.map(item => item.product.id), ["demo-oil", "first"]);
  assert.equal(homeShelf(featured, "tel", false).results.length, 5);
  assert.equal(JSON.stringify(products), before);
});

test("a smaller or empty catalog never gets stuck on a stale category", () => {
  const previous = homeShelf(LOCAL_DEMO_PRODUCTS.slice(0, 2), "masala");
  assert.equal(previous.results.length, 2);
  assert.equal(previous.active, undefined);
  assert.deepEqual(previous.lines, []);
  assert.deepEqual(homeShelf([], "ghee").results, []);
});

test("unit prices use the selected pack and skip ambiguous labels", () => {
  assert.equal(packUnitPrice(600, "500 ml"), "₹120 / 100 ml");
  assert.equal(packUnitPrice(1150, "1 L"), "₹115 / 100 ml");
  assert.equal(packUnitPrice(220, "0.5 KG"), "₹44 / 100 g");
  assert.equal(packUnitPrice(129, "250g"), "₹51.6 / 100 g");
  assert.equal(packUnitPrice(95, " 250 ML "), "₹38 / 100 ml");
  for (const unit of ["", null, "1 pc", "500 ml + 50 ml", "0 g", "3 x 1kg"]) {
    assert.equal(packUnitPrice(120, unit), "");
  }
  for (const value of [-1, 0, Infinity, NaN]) assert.equal(packUnitPrice(value, "1 L"), "");
});

test("each product line has a complete recipe with a thumbnail and a full image", () => {
  assert.equal(new Set(HOME_RECIPES.map(r => r.id)).size, HOME_RECIPES.length);
  assert.deepEqual(HOME_RECIPES.map(r => r.line), ZEEVAN_PRODUCT_LINES.map(l => l.key));
  for (const dish of HOME_RECIPES) {
    assert.ok(dish.title && dish.minutes > 0 && dish.serves > 0 && dish.ingredients.length && dish.steps.length);
    assert.equal(recipeCollection(LOCAL_DEMO_PRODUCTS, dish.line), ZEEVAN_PRODUCT_LINES.find(l => l.key === dish.line).shopPill);
    for (const suffix of ["", "-small"]) {
      const file = path.join(__dirname, "../public/atelier/recipe-" + dish.id + suffix + ".webp");
      const image = fs.readFileSync(file);
      assert.equal(image.toString("ascii", 8, 12), "WEBP");
      assert.ok(image.length < (suffix ? 16000 : 110000));
    }
  }
});

test("recipes do not point to unavailable, unpublished or hidden products", () => {
  for (const flags of [{ isPublished: false }, { showOnHome: false }, { stockQty: 0, stockCounter: 2 },
    { inStock: false }, { comingSoon: true }]) {
    assert.equal(recipeCollection([{ ...LOCAL_DEMO_PRODUCTS[0], ...flags }], "ghee"), null);
  }
  assert.equal(recipeCollection([], "honey"), null);
});

test("questions follow admin order, skip duplicates and honour a deliberately empty list", () => {
  const defaults = [{ q: "Default", a: "Default answer" }];
  assert.equal(homeQuestions(undefined, defaults), defaults);
  assert.deepEqual(homeQuestions({ faqs: [] }, defaults), []);
  assert.deepEqual(homeQuestions([null, { q: " A ", a: " B " }, { q: "a", a: "C" }, { q: "Hidden", a: "D", enabled: false },
    { q: "No answer" }, { q: "Next", a: "E" }], defaults), [{ q: "A", a: "B" }, { q: "Next", a: "E" }]);
  assert.equal(homeQuestions(Array.from({ length: 8 }, (_, i) => ({ q: String(i), a: "Y" })), defaults).length, 5);
});

test("home reviews use recent public comments and exclude sample, hidden and empty entries", () => {
  const older = { userName: "Asha Patel", rating: 4, comment: "Fresh", createdAt: "2026-01-01" };
  const product = { name: "Ghee", id: "g1", reviews: [
    older, { ...older, rating: 2, comment: "Too small", createdAt: "2026-02-01" },
    { ...older, rating: 8 }, { ...older, comment: " " }, null,
  ] };
  const reviews = homeReviews([product, { ...product, showOnHome: false }, { ...product, isLocalDemo: true }]);
  assert.deepEqual(reviews.map(r => r.quote), ["Too small", "Fresh"]);
  assert.equal(reviews[0].name, "Asha P.");
  assert.equal(reviews[0].productName, "Ghee");
  assert.equal(reviews[0].rating, 2);
  assert.deepEqual(homeReviews([]), []);
});
