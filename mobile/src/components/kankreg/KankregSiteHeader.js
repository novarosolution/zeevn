import { signInParams } from "../../navigation/webPaths";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { WEB_HEADER_HEIGHT, WEB_Z_INDEX, getWebHeaderHeight } from "../../theme/web";
import { CategoryLinks, HeaderSearch, StoreWordmark } from "./StoreNavigationParts";
import { KankregMobileNav } from "./loadKankregMobileNav";
import { buildKankregMobileNavItems, buildKankregNavItems, routeMatchesNav } from "./kankregNav";
import { useKankregLayout } from "../../theme/kankregBreakpoints";
import { KANKREG_HEADER } from "../../content/appContent";
import { safeNavigate } from "../../navigation/navigationRef";
import { injectWebCssOnce } from "../../utils/injectWebCssOnce";
import { ensureWebPremiumCss } from "../../utils/webPremiumCss";
import { LiveOrderDock, hideLiveOrderDock } from "../store/StoreTracker";
import { StoreLink } from "./StoreLink";

export const KANKREG_HEADER_BODY_HEIGHT = WEB_HEADER_HEIGHT;
export { getKankregChromeTop } from "../../theme/kankregChrome";

const paths = { Home: "/", Shop: "/shop", About: "/about", Admin: "/admin", Delivery: "/delivery/dashboard" };
if (Platform.OS === "web") ensureWebPremiumCss();

function ShopNavigation({ go, current }) {
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const trigger = useRef(null);
  const links = useRef(null);
  const keyboardOpen = useRef(false);

  useEffect(() => {
    if (open && keyboardOpen.current) links.current?.querySelector("a")?.focus();
    keyboardOpen.current = false;
  }, [open]);

  useEffect(() => setOpen(false), [current]);

  useEffect(() => {
    if (!open) return undefined;
    const dismiss = (event) => {
      if (!root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  const visit = (pill) => {
    setOpen(false);
    go("Shop", false, pill ? { pill } : {});
  };
  return (
    <div ref={root} className="zv-shop-nav"
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}
      onKeyDown={(event) => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          if (!open) {
            keyboardOpen.current = true;
            setOpen(true);
          } else {
            const options = Array.from(links.current.querySelectorAll("a"));
            const index = options.indexOf(document.activeElement);
            const next = event.key === "ArrowDown" ? index + 1 : (index <= 0 ? options.length - 1 : index - 1);
            options[next % options.length]?.focus();
          }
        } else if (open && event.key === "Escape") {
          setOpen(false);
          trigger.current?.focus();
        }
      }}>
      <StoreLink href="/shop" aria-current={current === "Shop" ? "page" : current === "Product" ? "location" : undefined}
        onNavigate={() => visit()}>Shop</StoreLink>
      <button ref={trigger} type="button" aria-label="Shop by category"
        aria-expanded={open} aria-controls={open ? "zv-shop-links" : undefined} onClick={() => setOpen(!open)}>
        <Ionicons name="chevron-down" size={15} color="currentColor" />
      </button>
      {open && (
        <div id="zv-shop-links" ref={links}>
          <CategoryLinks visit={visit} />
        </div>
      )}
    </div>
  );
}

// Mounted outside the screen stack so that the cart count and navigation stay
// available as screens change. The native app has its own per-screen header.
export default function KankregSiteHeader({ navigationRef, navReady = false }) {
  const { isMobileWeb, width } = useKankregLayout();
  const { totalItems } = useCart();
  const { isAuthenticated, user } = useAuth();
  const { isDark } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [current, setCurrent] = useState(null);
  const close = useCallback(() => setMobileOpen(false), []);

  useEffect(() => {
    if (!navReady || !navigationRef?.isReady?.()) return undefined;
    const sync = () => setCurrent(navigationRef.getCurrentRoute()?.name);
    sync();
    return navigationRef.addListener("state", sync);
  }, [navigationRef, navReady]);

  useEffect(close, [current, isMobileWeb, close]);

  if (Platform.OS !== "web" || current?.startsWith("Admin") || current === "YoupiCheckout" || current === "PickLocation") return null;

  const go = (name, requiresAuth = false, params) => {
    if (requiresAuth && !isAuthenticated) safeNavigate("Login", signInParams(name, params));
    else safeNavigate(name, params);
    close();
  };
  const search = (q) => go("Shop", false, q ? { q } : { focusSearch: true });
  const account = isAuthenticated ? KANKREG_HEADER.accountLabel : KANKREG_HEADER.signInLabel;
  const nav = { go, user };

  return (
    <>
      <header className="zv-header zv-nav-theme" data-dark={isDark} style={{ zIndex: WEB_Z_INDEX.header }}>
        <div className="zv-header-row" style={{ height: getWebHeaderHeight(width) }}>
          {isMobileWeb && (
            <button type="button" className="zv-menu-button" onClick={() => setMobileOpen(true)}
              aria-controls={mobileOpen ? "zv-store-menu" : undefined} aria-expanded={mobileOpen} aria-haspopup="dialog" aria-label={KANKREG_HEADER.menuOpenA11y}>
              <Ionicons name="menu-outline" size={25} color="currentColor" />
            </button>
          )}
          <StoreWordmark isDark={isDark} onHome={() => go("Home")} />
          {!isMobileWeb && (
            <nav aria-label="Main">
              {buildKankregNavItems(nav).map((item) => item.key === "Shop" ? (
                <ShopNavigation key={item.key} current={current} go={go} />
              ) : (
                <StoreLink key={item.key} href={paths[item.key]} onNavigate={item.onPress}
                  aria-current={routeMatchesNav(item.key, current) ? "page" : undefined}>
                  {item.key === "About" ? "Our Story" : item.label}
                </StoreLink>
              ))}
            </nav>
          )}
          <div className="zv-header-actions">
            {!isMobileWeb && current !== "Shop" ? (
              <HeaderSearch onSearch={search} />
            ) : (
              <button type="button" onClick={() => search("")} aria-label={KANKREG_HEADER.searchA11y}>
                <Ionicons name="search-outline" size={21} color="currentColor" />
              </button>
            )}
            {!isMobileWeb && (
              <StoreLink className="zv-account" href={isAuthenticated ? "/profile" : "/login"}
                aria-label={account} title={account} onNavigate={() => isAuthenticated ? go("Profile", true) : go("Login")}>
                <Ionicons name="person-outline" size={23} color="currentColor" />
              </StoreLink>
            )}
            <StoreLink href="/cart" className="zv-bag" onNavigate={() => go("Cart")}
              aria-label={`Cart, ${totalItems} ${totalItems === 1 ? "item" : "items"}`}>
              <Ionicons name="bag-outline" size={24} color="currentColor" />
              <span className="zv-quantity">{totalItems > 99 ? "99+" : totalItems}</span>
            </StoreLink>
          </div>
        </div>
      </header>
      {isMobileWeb && mobileOpen && KankregMobileNav && (
        <KankregMobileNav items={buildKankregMobileNavItems(nav)} currentRouteName={current}
          onClose={close} isDark={isDark} isAuthenticated={isAuthenticated} user={user}
          onSearch={search} onShop={(pill) => go("Shop", false, pill ? { pill } : {})}
          onSignIn={() => go("Login")} onAccount={() => go("Profile", true)}
          totalItems={totalItems} onLogoPress={() => go("Home")} />
      )}
      <LiveOrderDock hidden={hideLiveOrderDock(current)} />
    </>
  );
}

injectWebCssOnce("zeevan-header", `
.zv-header {
  position: fixed; inset: 0 0 auto;
  background: var(--nav-paper); border-bottom: 1px solid var(--nav-line);
}
.zv-header-row, .zv-header nav, .zv-shop-nav, .zv-header-actions {
  display: flex; align-items: center;
}
.zv-header-row {
  max-width: 1360px; padding-inline: clamp(24px, 5.6vw, 80px); margin: 0 auto;
  justify-content: space-between; gap: clamp(32px, 6vw, 94px);
}
.zv-header-actions a { min-width: 44px; }
.zv-header nav { gap: clamp(26px, 2.6vw, 42px); margin-right: auto; }
.zv-header nav > a, .zv-shop-nav > a { position: relative; }
.zv-header nav > a::after, .zv-shop-nav > a::after {
  content: ""; position: absolute; left: 0; right: 0; bottom: 2px;
  height: 2px; background: #c79241; border-radius: 4px;
  transform: scaleX(0); transition: transform .2s;
}
.zv-header nav > a:is([aria-current],:hover)::after, .zv-shop-nav > a:is([aria-current],:hover)::after { transform: scaleX(1); }
.zv-shop-nav { position: relative; margin-right: -9px; }
.zv-shop-nav button { min-width: 27px; transition: transform .2s; }
.zv-shop-nav button[aria-expanded=true] { transform: rotate(180deg); }
#zv-shop-links {
  position: absolute; left: -54px; top: calc(100% + 11px); width: 412px;
  max-height: calc(100dvh - 90px); overflow-y: auto;
  border: 1px solid var(--nav-line); background: var(--nav-paper);
  border-radius: 19px; padding: 12px 20px 20px; box-shadow: 0 20px 55px #0e2c1f29;
}
@media (prefers-reduced-motion: no-preference) {
  #zv-shop-links { animation: zv-shop-enter .23s ease-out; }
  @keyframes zv-shop-enter { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: none; } }
}
@media (prefers-reduced-motion: reduce) {
  .zv-shop-nav button, .zv-header nav > a::after, .zv-shop-nav > a::after { transition: none; }
}
.zv-header-actions { gap: 8px; }
.zv-header .zv-search { margin-right: 12px; height: 42px; width: clamp(190px,20vw,280px); }
.zv-header .zv-search input { font-size: 15px; }
.zv-header-actions a, .zv-header-actions > button { border-radius: 50%; }
.zv-header-actions a:hover, .zv-header-actions > button:hover { background: var(--nav-tint); }
.zv-header .zv-bag { position: relative; }
.zv-quantity {
  position: absolute; top: 1px; right: -1px;
  display: grid; place-items: center; min-width: 19px; height: 19px; padding: 0 4px; border-radius: 20px;
  background: var(--nav-badge); color: var(--nav-number); font-size: 11px; font-weight: 700;
}
@media (max-width: 1199px) {
  .zv-header-row { gap: 30px; }
  .zv-header nav { gap: 22px; }
}
@media (max-width: 1079px) {
  .zv-header-row { padding-inline: max(12px, 3vw); }
  .zv-header .zv-wordmark { position: absolute; left: 50%; transform: translateX(-50%); width: clamp(91px, 26vw, 117px); }
  .zv-header .zv-wordmark svg { top: 13%; }
  .zv-header-actions { gap: 0; }
  .zv-quantity { height: 17px; min-width: 17px; top: 2px; right: 0; }
}
@media (max-width: 359px) {
  .zv-header .zv-wordmark { left: 45%; }
}
`);
