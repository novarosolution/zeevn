/**
 * After `expo export --platform web`, GitHub Pages still runs Jekyll unless a
 * `.nojekyll` file exists at the site root. Without it, folders like `_expo`
 * are not published correctly and the web bundle never loads.
 *
 * Also injects Lighthouse-friendly head tags and LCP preload into `index.html`.
 *
 * @see https://github.com/expo/expo/issues/34066
 */
const fs = require("fs");
const path = require("path");

const dist = path.join(__dirname, "..", "dist");
const marker = path.join(dist, ".nojekyll");
const indexHtml = path.join(dist, "index.html");

function walkFiles(dir, matcher, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, matcher, results);
    } else if (matcher(entry.name, full)) {
      results.push(full);
    }
  }
  return results;
}

const SITE_URL = String(process.env.EXPO_PUBLIC_SITE_URL || "https://zeevan.shop").replace(
  /\/+$/,
  ""
);

function injectAfterViewport(html, tags) {
  const block = tags.filter(Boolean).join("\n");
  if (!block) return html;
  const viewport = html.match(/<meta[^>]+name="viewport"[^>]*>/i);
  if (viewport) {
    return html.replace(viewport[0], `${viewport[0]}\n${block}`);
  }
  return html.replace("<head>", `<head>\n${block}`);
}

function stripSourceMaps(distRoot) {
  let removed = 0;
  walkFiles(distRoot, (name) => name.endsWith(".map"), []).forEach((file) => {
    fs.unlinkSync(file);
    removed += 1;
  });
  if (removed) {
    console.log(`[post-export-web] removed ${removed} source map file(s)`);
  }
}

function stripSourceMapComments(html) {
  return html.replace(/\n\/\/# sourceMappingURL=.*$/gm, "");
}

const PUBLIC_ROUTES = [
  { loc: "/", changefreq: "daily", priority: "1.0" },
  { loc: "/shop", changefreq: "daily", priority: "0.9" },
  { loc: "/about", changefreq: "monthly", priority: "0.7" },
  { loc: "/privacy", changefreq: "yearly", priority: "0.3" },
  { loc: "/terms", changefreq: "yearly", priority: "0.3" },
];

function writeSitemap() {
  const urls = PUBLIC_ROUTES.map(
    (route) =>
      `  <url><loc>${SITE_URL}${route.loc}</loc><changefreq>${route.changefreq}</changefreq><priority>${route.priority}</priority></url>`
  ).join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  fs.writeFileSync(path.join(dist, "sitemap.xml"), xml);
  console.log("[post-export-web] wrote dist/sitemap.xml");
}

function copyRobotsTxt() {
  const src = path.join(__dirname, "..", "public", "robots.txt");
  const dest = path.join(dist, "robots.txt");
  if (fs.existsSync(src)) {
    const rules = fs.readFileSync(src, "utf8").replace(/^Sitemap:.*$/im, `Sitemap: ${SITE_URL}/sitemap.xml`);
    fs.writeFileSync(dest, rules);
    console.log("[post-export-web] copied public/robots.txt");
  } else {
    fs.writeFileSync(
      dest,
      `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`
    );
    console.log("[post-export-web] wrote dist/robots.txt");
  }
}

function toPublicAssetPath(distRoot, absolutePath) {
  const rel = path.relative(distRoot, absolutePath).split(path.sep).join("/");
  return `/${rel}`;
}

if (!fs.existsSync(dist)) {
  console.warn("[post-export-web] dist/ not found — run expo export first.");
  process.exit(0);
}

fs.writeFileSync(marker, "");
console.log("[post-export-web] wrote dist/.nojekyll (GitHub Pages + _expo)");

stripSourceMaps(dist);

if (fs.existsSync(indexHtml)) {
  let html = fs.readFileSync(indexHtml, "utf8");
  html = stripSourceMapComments(html);

  // Remove render-blocking Leaflet CSS from home (maps lazy-load their own chunk).
  html = html.replace(/<link[^>]+leaflet[^>]*>\s*/gi, "");

  const headInject = [
    '<meta name="description" content="Zeevan — premium A2 bilona ghee, cold-pressed oils, masala &amp; Haldar honey. Shop artisan pantry staples with live delivery tracking." />',
    '<meta name="robots" content="index, follow, max-image-preview:large" />',
    '<meta name="theme-color" content="#FBF6EC" media="(prefers-color-scheme: light)" />',
    '<meta name="theme-color" content="#0F3D24" media="(prefers-color-scheme: dark)" />',
    '<meta name="color-scheme" content="light dark" />',
    '<meta property="og:site_name" content="Zeevan" />',
    '<meta property="og:type" content="website" />',
    '<meta property="og:locale" content="en_IN" />',
    '<meta property="og:title" content="Zeevan — Premium A2 Ghee &amp; Artisan Pantry" />',
    '<meta property="og:description" content="Premium A2 ghee, tel, masala &amp; honey — delivered fresh to your door." />',
    '<meta property="og:url" content="' + SITE_URL + '/" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    '<meta name="twitter:title" content="Zeevan — Premium A2 Ghee &amp; Artisan Pantry" />',
    '<link rel="canonical" href="' + SITE_URL + '/" />',
  ];

  headInject.forEach((tag) => {
    const name = tag.match(/name="([^"]+)"/)?.[1];
    const prop = tag.match(/property="([^"]+)"/)?.[1];
    const rel = tag.match(/rel="([^"]+)"/)?.[1];
    const media = tag.match(/media="([^"]+)"/)?.[1];
    if (media ? html.includes(`media="${media}"`) : name && html.includes(`name="${name}"`)) return;
    if (prop && html.includes(`property="${prop}"`)) return;
    if (rel && html.includes(`rel="${rel}"`)) return;
    html = html.replace("</head>", `  ${tag}\n</head>`);
  });

  // Match the exact art and portrait breakpoint used by WebPremiumHero.
  // Metro can name assets with a content hash and no original filename.
  const images = walkFiles(path.join(dist, "assets"), (name) => name.endsWith(".webp") || !name.includes("."));
  function heroPath(kind) {
    const base = `farm-${kind}-ghee`;
    const named = images.find((file) => path.basename(file).startsWith(base + "."));
    if (named) return toPublicAssetPath(dist, named);
    const source = path.join(__dirname, "..", "assets", base + ".webp");
    if (!fs.existsSync(source)) return "";
    const bytes = fs.readFileSync(source);
    const hashed = images.find((file) =>
      fs.statSync(file).size === bytes.length && fs.readFileSync(file).equals(bytes)
    );
    return hashed ? toPublicAssetPath(dist, hashed) : "";
  }

  const phone = heroPath("phone");
  const desktop = heroPath("desktop");
  const preloads = [[phone, "(max-width: 679px)"], [desktop, "(min-width: 680px)"]]
    .filter(([href]) => href && !html.includes(`href="${href}"`))
    .map(([href, media]) =>
      `<link rel="preload" as="image" type="image/webp" href="${href}" fetchpriority="high" media="${media}" />`
    );
  html = injectAfterViewport(html, preloads);
  const shareImage = desktop || phone;
  if (shareImage && !html.includes('property="og:image"')) {
    html = html.replace("</head>", [
      `  <meta property="og:image" content="${SITE_URL}${shareImage}" />`,
      `  <meta name="twitter:image" content="${SITE_URL}${shareImage}" />`,
      "</head>",
    ].join("\n"));
  }

  if (!html.includes('lang="en"')) {
    html = html.replace("<html", '<html lang="en"');
  }

  fs.writeFileSync(indexHtml, html);
  console.log("[post-export-web] injected meta tags into dist/index.html");

  // SPA fallback — direct /shop, /about, etc. on static hosts (GitHub Pages, serve).
  const spaFallback = path.join(dist, "404.html");
  fs.copyFileSync(indexHtml, spaFallback);
  console.log("[post-export-web] wrote dist/404.html for client-side routing");
}

function copyFavicon() {
  const dark = path.join(__dirname, "..", "assets", "app-icon-dark.png");
  const png = path.join(__dirname, "..", "assets", "favicon.png");
  const src = fs.existsSync(png) ? png : dark;
  if (!fs.existsSync(src) || !fs.existsSync(dist)) return;

  fs.copyFileSync(src, path.join(dist, "favicon.png"));
  fs.copyFileSync(src, path.join(dist, "favicon.ico"));

  if (!fs.existsSync(indexHtml)) return;
  let html = fs.readFileSync(indexHtml, "utf8");
  const version = String(fs.statSync(src).mtimeMs);
  const tags = `<link rel="icon" type="image/png" href="/favicon.png?v=${version}" />\n    <link rel="apple-touch-icon" href="/favicon.png?v=${version}" />`;
  html = html.replace(/<link rel="apple-touch-icon"[^>]*>\s*/gi, "");
  if (/<link rel="icon"[^>]*>/i.test(html)) {
    html = html.replace(/<link rel="icon"[^>]*>/i, tags);
  } else {
    html = html.replace("</head>", `    ${tags}\n  </head>`);
  }
  fs.writeFileSync(indexHtml, html);
  const spaFallback = path.join(dist, "404.html");
  fs.copyFileSync(indexHtml, spaFallback);
  console.log("[post-export-web] wrote current Zeevan favicon");
}

writeSitemap();
copyRobotsTxt();
copyFavicon();
