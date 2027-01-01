import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { KANKREG_HEADER, ZEEVAN_BRAND_ASSETS } from "../../content/appContent";
import { ZEEVAN_PRODUCT_LINES } from "../../content/zeevanCatalogContent";
import { pantryImages } from "../../content/pantryImages";
import { webHref } from "../../navigation/webPaths";
import { WEB_FONT_STACK_BODY, WEB_FONT_STACK_DISPLAY } from "../../theme/webTypography";
import { resolveBundledModuleSrc } from "../../utils/image";
import { injectWebCssOnce } from "../../utils/injectWebCssOnce";
import { StoreLink } from "./StoreLink";

export function StoreWordmark({ isDark, onHome }) {
  const logo = isDark ? ZEEVAN_BRAND_ASSETS.wordmarkLight : ZEEVAN_BRAND_ASSETS.wordmark;
  return (
    <StoreLink className="zv-wordmark" href="/" aria-label="Zeevan home" onNavigate={onHome}>
      <span><img src={resolveBundledModuleSrc(logo)} alt="Zeevan" /></span>
      <svg aria-hidden="true" viewBox="0 0 28 22" fill="currentColor">
        <path d="M10 21C8 14 10 5 26 1c-1 10-6 16-14 17l7-10q-6 5-9 13ZM8 18C1 15 0 10 1 5c6 1 9 6 7 13Z" />
      </svg>
    </StoreLink>
  );
}

export function HeaderSearch({ onSearch }) {
  return (
    <form className="zv-search" role="search" action="/shop" onSubmit={(event) => {
      event.preventDefault();
      onSearch(event.currentTarget.elements.namedItem("q").value.trim());
    }}>
      <button type="submit" aria-label="Submit search">
        <Ionicons name="search-outline" color="currentColor" size={20} />
      </button>
      <input type="search" name="q" aria-label={KANKREG_HEADER.searchA11y}
        enterKeyHint="search" autoComplete="off" placeholder="Search products…" maxLength={120} />
    </form>
  );
}

export function CategoryLinks({ visit }) {
  return (
    <div className="zv-collections">
      <div className="zv-collections-title">
        <h2>Shop by category</h2>
        <StoreLink href="/shop" aria-label="Shop all products" onNavigate={() => visit()}>
          Shop all <Ionicons name="arrow-forward" size={16} color="currentColor" />
        </StoreLink>
      </div>
      <div className="zv-collection-tiles">
        {ZEEVAN_PRODUCT_LINES.map(({ key, shopPill, label }) => (
          <StoreLink key={key} href={webHref("Shop", { pill: shopPill })}
            onNavigate={() => visit(shopPill)} aria-label={label}>
            <img src={resolveBundledModuleSrc(pantryImages[key])} alt="" decoding="async" />
            <span>{shopPill}</span>
          </StoreLink>
        ))}
      </div>
    </div>
  );
}

injectWebCssOnce("zeevan-navigation", `
.zv-nav-theme {
  --nav-paper: #fffdf7;
  --nav-tint: #f5f5ec;
  --nav-line: #28381924;
  --nav-accent: #507035;
  --nav-badge: #244833;
  --nav-number: white;
  --nav-active: #eaf0e5;
  --nav-gold: #93611b;
  color: #173b28;
  font: 600 16px/1.4 ${WEB_FONT_STACK_BODY};
}
.zv-nav-theme[data-dark="true"] {
  --nav-paper: #142e21;
  --nav-tint: #203e2f;
  --nav-line: #fff8e72b;
  --nav-accent: #edc781;
  --nav-badge: #f3cf86;
  --nav-number: #142e21;
  --nav-active: #294d36;
  --nav-gold: #edc781;
  color: #fff8e7;
}
.zv-nav-theme, .zv-nav-theme * { box-sizing: border-box; }
.zv-nav-theme a, .zv-nav-theme button {
  background: none; color: inherit; text-decoration: none; cursor: pointer; padding: 0;
  border: 0; display: inline-flex; justify-content: center; align-items: center;
  min-height: 44px; white-space: nowrap; font: inherit;
}
.zv-nav-theme button { min-width: 44px; }
.zv-nav-theme :is(a, button):focus-visible { outline: 2px solid var(--nav-accent); outline-offset: 2px; }
.zv-wordmark { position: relative; width: 132px; flex-shrink: 0; }
.zv-wordmark span { width: 100%; overflow: hidden; aspect-ratio: 5 / 1; margin-top: 6%; }
.zv-wordmark img { width: 121%; max-width: none; display: block; transform: translateY(-26.5%); }
.zv-nav-theme[data-dark="false"] .zv-wordmark img {
  filter: brightness(0) saturate(100%) invert(18%) sepia(12%) saturate(1645%) hue-rotate(95deg);
}
.zv-wordmark svg { position: absolute; width: 15%; top: 6%; right: -3%; color: var(--nav-accent); }
.zv-search {
  display: flex; align-items: center;
  background: var(--nav-tint); border: 1px solid var(--nav-line); border-radius: 32px;
  padding: 0 14px 0 2px; height: 44px;
}
.zv-search input {
  color: inherit; min-width: 0; width: 100%; font: 400 16px ${WEB_FONT_STACK_BODY};
  background: none; border: none; padding: 0; height: 100%;
}
.zv-search input::placeholder { color: inherit; opacity: .7; }
.zv-nav-theme .zv-search input:focus { outline: none; }
.zv-search:focus-within { outline: 2px solid var(--nav-accent); }
.zv-collections-title {
  display: flex; align-items: center; justify-content: space-between;
  gap: 8px; margin-bottom: 9px;
}
.zv-collections-title h2 {
  font: 600 clamp(19px,5.6vw,23px)/1.12 ${WEB_FONT_STACK_DISPLAY}; letter-spacing: -.04em; margin: 0;
}
.zv-collections-title a { gap: 5px; font-size: 14px; color: var(--nav-gold); }
.zv-collections-title a:hover { text-decoration: underline; text-underline-offset: 4px; }
.zv-collection-tiles { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 10px; }
.zv-collection-tiles a {
  position: relative; isolation: isolate; overflow: hidden; background: #614326;
  height: clamp(78px, 11vh, 108px); border-radius: 13px; justify-content: flex-start;
  align-items: flex-end; padding: 12px 14px; color: white;
  font: 600 20px/1.15 ${WEB_FONT_STACK_DISPLAY}; letter-spacing: -.025em;
}
.zv-collection-tiles img, .zv-collection-tiles a::after {
  position: absolute; inset: 0; width: 100%; height: 100%; z-index: -2; object-fit: cover;
}
.zv-collection-tiles a::after {
  content: ""; z-index: -1; background: linear-gradient(24deg,#1a0f04ed, #301e0745 56%, transparent 86%);
}
@media (prefers-reduced-motion: no-preference) {
  .zv-collection-tiles img { transition: transform .55s cubic-bezier(.2,.7,.3,1); }
  .zv-collection-tiles a:is(:hover,:focus-visible) img { transform: scale(1.075); }
}
`);
