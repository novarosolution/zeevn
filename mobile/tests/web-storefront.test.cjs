// Run with Node 22.15+ from the repository root using node --test mobile/tests/web-storefront.test.cjs
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { test } = require("node:test");
const { applyShopFilters, getCatalogPriceBounds, getProductPrice, getShopPackResults } = require("../src/utils/shopFilters.js");
const { productToCartLine } = require("../src/utils/productCart.js");
const { LOCAL_DEMO_PRODUCTS } = require("../src/content/localDemoProducts.js");
const { films, packScene, scenePhoto } = require("../src/content/storeMedia.js");
const { isProductPurchasable, getProductCardFlags, getHomeCatalogProducts } = require("../src/utils/productAvailability.js");

const products = [
  {
    id: "ghee", name: "Cow Ghee", category: "Ghee", price: 1200, stockQty: 2,
    variants: [{ label: "1 L", price: 1200 }, { label: "500 ml", price: 600 }],
  },
  { id: "oil", name: "Mustard Oil", category: "Oil", unit: "500 ml", price: 310, stockQty: 3 },
  { id: "honey", name: "Haldar Honey", category: "Honey", price: 700, stockQty: 0, stockCounter: 4 },
  { id: "masala", name: "Garam Masala", category: "Spices", price: 110, comingSoon: true, stockQty: 5 },
  { id: "hidden", name: "New ghee", category: "Ghee", price: 50, stockQty: 3, isPublished: false },
];

const ids = (filters) => applyShopFilters(products, filters).map((product) => product.id);

test("shop search accepts local names, pack sizes, extra spaces and reversed word order", () => {
  for (const query of ["તેલ 500 ml", "तेल", "500ml tel", "  MuStArD    OIL "]) {
    assert.deepEqual(ids({ searchQuery: query }), ["oil"]);
  }
  assert.deepEqual(ids({ searchQuery: "ઘી 500ml" }), ["ghee"]);
  assert.deepEqual(ids({ searchQuery: "घी" }), ["ghee"]);
  assert.deepEqual(ids({ searchQuery: "મધ" }), ["honey"]);
  assert.deepEqual(ids({ searchQuery: "मसाला" }), ["masala"]);
  assert.deepEqual(ids({ searchQuery: "unknown" }), []);
});

test("category links only return published products from the requested line", () => {
  for (const pill of ["Ghee", "Oil", "Honey", "Masala"]) {
    assert.deepEqual(ids({ pill }), [pill.toLowerCase()]);
  }
  assert.deepEqual(ids({ pill: "Ghee", searchQuery: "oil" }), []);
});

test("starting price, sorting and price filters agree with the available pack sizes", () => {
  assert.equal(getProductPrice(products[0]), 600);
  assert.deepEqual(ids({ sortKey: "price-asc" }), ["masala", "oil", "ghee", "honey"]);
  assert.deepEqual(ids({ minPrice: 500, maxPrice: 650 }), ["ghee"]);
  const line = productToCartLine(products[0], "500 ml");
  assert.equal(line.price, 600);
  assert.equal(line.variantLabel, "500 ml");
});

test("counter stock, unreleased and unpublished products cannot be ordered online", () => {
  assert.equal(getProductCardFlags(products[2]).isAvailableAtCounter, true);
  assert.equal(getProductCardFlags(products[3]).isComingSoon, true);
  assert.deepEqual(products.map(isProductPurchasable), [true, true, false, false, false]);
});

test("the web catalogue matches price and search against the very same pack", () => {
  const [ghee] = LOCAL_DEMO_PRODUCTS;
  const large = getShopPackResults(LOCAL_DEMO_PRODUCTS, { minPrice: 1000, maxPrice: 2500 });
  assert.equal(large.length, 1);
  assert.equal(large[0].product, ghee);
  assert.deepEqual(large[0].packs, [{ label: "1 L", price: 1150 }]);
  assert.deepEqual(getShopPackResults(LOCAL_DEMO_PRODUCTS, { minPrice: 1000, searchQuery: "ઘી 500ml" }), []);
  const small = getShopPackResults(LOCAL_DEMO_PRODUCTS, { searchQuery: "500 ml", sortKey: "price-asc" });
  assert.deepEqual(small.map(({ packs }) => packs.map((p) => p.price)), [[160], [600]]);
  assert.equal(getCatalogPriceBounds(LOCAL_DEMO_PRODUCTS).max, 1200);
});

test("pack selection preserves the source catalogue, single-size items and publication status", () => {
  const before = JSON.stringify(products);
  const result = getShopPackResults(products, { sortKey: "price-asc" });
  assert.deepEqual(result.map(({ product }) => product.id), ["masala", "oil", "ghee", "honey"]);
  assert.deepEqual(result[2].packs.map((p) => p.label), ["500 ml", "1 L"]);
  assert.deepEqual(result[1].packs, []);
  assert.equal(JSON.stringify(products), before);
});

test("both responsive store images are included in the public web assets", () => {
  for (const banner of ["pantry", "story"]) {
    for (const width of [900, 1840]) {
      const data = fs.readFileSync(path.join(__dirname, "../public/atelier", banner + "-" + width + ".webp"));
      assert.equal(data.toString("ascii", 8, 12), "WEBP");
      assert.ok(data.length < 350000);
    }
  }
});

test("the four local examples cover the home and shop categories with consistent variant prices", () => {
  const preview = getHomeCatalogProducts(LOCAL_DEMO_PRODUCTS);
  assert.equal(preview.length, 4);
  assert.equal(new Set(preview.map(item => item.id)).size, 4);
  for (const pill of ["Ghee", "Oil", "Masala", "Honey"]) {
    const matches = applyShopFilters(preview, { pill });
    assert.equal(matches.length, 1);
    const [item] = matches;
    assert.equal(item.isLocalDemo, true);
    assert.match(item.id, /^demo-/);
    assert.ok(isProductPurchasable(item));
    assert.ok(getProductPrice(item) > 0);
    assert.equal(productToCartLine(item).price, item.price);
    for (const size of item.variants || []) {
      const line = productToCartLine(item, size.label);
      assert.equal(line.price, size.price);
      assert.equal(line.isLocalDemo, true);
      assert.equal(line.variantLabel, size.label);
    }
  }
});

test("each pack and its cart line resolve to the same gallery and preview files", () => {
  const scenes = new Set(["rotli"]);
  for (const product of LOCAL_DEMO_PRODUCTS) {
    for (const pack of product.variants || [{ label: product.unit }]) {
      const line = productToCartLine(product, pack.label);
      const key = packScene(product, pack.label);
      assert.ok(key);
      assert.equal(key, packScene(line, line.variantLabel || line.unit));
      assert.equal(key.endsWith("-500"), pack.label === "500 ml");
      scenes.add(key);
    }
  }
  assert.equal(scenes.size, 7);
  for (const key of scenes) {
    for (const small of [true, false]) {
      const image = fs.readFileSync(path.join(__dirname, "../public", scenePhoto(key, small)));
      assert.equal(image.toString("ascii", 8, 12), "WEBP");
    }
  }
  assert.equal(packScene(LOCAL_DEMO_PRODUCTS[0], "2 L"), "");
  assert.equal(packScene({ name: "Buffalo Ghee" }), "");
  assert.equal(packScene({ name: "A2 Desi Cow Ghee", brand: "Other" }), "");
});

test("short films have a poster, fast-start MP4 video and no audio track", () => {
  for (const { id } of Object.values(films)) {
    const base = path.join(__dirname, "../public/atelier", id);
    const data = fs.readFileSync(base + ".mp4");
    assert.ok(fs.statSync(base + ".webp").size > 0);
    assert.ok(data.indexOf("moov") > 0 && data.indexOf("moov") < data.indexOf("mdat"));
    const metadata = data.subarray(0, data.indexOf("mdat"));
    assert.ok(metadata.includes("avc1") && metadata.includes("vide"));
    assert.ok(!metadata.includes("soun"));
  }
});

test("web export resolves named and hashed hero assets and respects the configured site", (t) => {
  const mobile = path.resolve(__dirname, "..");
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "zeevan-export-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  for (const dir of ["scripts", "public", "assets", "dist/assets"]) {
    fs.mkdirSync(path.join(root, dir), { recursive: true });
  }
  for (const file of ["scripts/post-export-web.js", "public/robots.txt", "assets/favicon.png",
    "assets/farm-phone-ghee.webp", "assets/farm-desktop-ghee.webp"]) {
    fs.copyFileSync(path.join(mobile, file), path.join(root, file));
  }
  const dist = path.join(root, "dist");
  fs.copyFileSync(path.join(root, "assets/farm-phone-ghee.webp"), path.join(dist, "assets/abc123"));
  fs.copyFileSync(path.join(root, "assets/farm-desktop-ghee.webp"), path.join(dist, "assets/farm-desktop-ghee.xyz.webp"));
  const template = fs.readFileSync(path.join(mobile, "public/index.html"), "utf8")
    .replace("%LANG_ISO_CODE%", "en")
    .replace("%WEB_TITLE%", "Zeevan")
    .replace("</body>", '<script src="/_expo/app.js" defer></script></body>');
  fs.writeFileSync(path.join(dist, "index.html"), template);
  for (let i = 0; i < 2; i++) {
    execFileSync(process.execPath, [path.join(root, "scripts/post-export-web.js")], {
      env: { ...process.env, EXPO_PUBLIC_SITE_URL: "https://test.example/" },
    });
  }
  const read = (file) => fs.readFileSync(path.join(dist, file), "utf8");
  const html = read("index.html");
  assert.equal(html.match(/id="zv-start"/g)?.length, 1);
  assert.match(html, /id="zv-start"[\s\S]*src="\/zeevan-brand.png"[\s\S]*id="root"[\s\S]*src="\/_expo\/app.js"/);
  assert.deepEqual(fs.readFileSync(path.join(mobile, "public/zeevan-brand.png")),
    fs.readFileSync(path.join(mobile, "assets/zeevan-brand.png")));
  assert.equal(html.match(/rel="preload"/g)?.length, 2);
  assert.equal(html.match(/rel="apple-touch-icon"/g)?.length, 1);
  assert.match(html, /href="\/assets\/abc123"[^>]*max-width: 679px/);
  assert.match(html, /href="\/assets\/farm-desktop-ghee.xyz.webp"[^>]*min-width: 680px/);
  assert.match(html, /property="og:image" content="https:\/\/test.example\/assets\/farm-desktop-ghee.xyz.webp"/);
  assert.doesNotMatch(html, /kankreg-lcp-shell/);
  assert.equal(html, read("404.html"));
  assert.ok(read("robots.txt").includes("Sitemap: https://test.example/sitemap.xml"));
  assert.ok(read("sitemap.xml").includes("<loc>https://test.example/shop</loc>"));
  assert.ok(!read("sitemap.xml").includes("/admin"));
});

test("the story hides preset counts but keeps edits with the same heading", () => {
  const { isStorySample } = require("../src/content/storySamples.js");
  const defaults = { sidebarStats: [], values: [] };
  assert.ok(isStorySample("sidebarStats", { value: "12.5k+", label: "Orders fulfilled" }, defaults));
  assert.equal(isStorySample("sidebarStats", { value: "18", label: "Orders fulfilled" }, defaults), false);
  assert.equal(isStorySample("values", { title: "Purity first", body: "New store text" }, defaults), false);
});
