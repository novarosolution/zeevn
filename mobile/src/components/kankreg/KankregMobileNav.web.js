import React, { useLayoutEffect, useRef } from "react";
import { Ionicons } from "@expo/vector-icons";
import { KANKREG_HEADER } from "../../content/appContent";
import { webHref } from "../../navigation/webPaths";
import { injectWebCssOnce } from "../../utils/injectWebCssOnce";
import { renderWebPortal } from "../../utils/renderWebPortal";
import { StoreLink } from "./StoreLink";
import { CategoryLinks, HeaderSearch, StoreWordmark } from "./StoreNavigationParts";
import { routeMatchesNav } from "./kankregNav";

const destinations = {
  Home: ["Home", "home-outline"],
  About: ["About", "leaf-outline"],
  Cart: ["Cart", "bag-outline"],
  Orders: ["MyOrders", "receipt-outline"],
  Rewards: ["RedeemRewards", "gift-outline"],
  Admin: ["AdminDashboard", "shield-checkmark-outline"],
  Delivery: ["DeliveryDashboard", "bicycle-outline"],
};

export default function KankregMobileNav({
  items, currentRouteName, onClose, isDark, isAuthenticated, user, onSignIn, onAccount,
  onLogoPress, onSearch, onShop, totalItems = 0,
}) {
  const dialog = useRef(null);
  const displayName = isAuthenticated && String(user?.name || user?.email || "").trim();

  useLayoutEffect(() => {
    const node = dialog.current;
    const trigger = document.activeElement;
    node.showModal();
    return () => {
      node.close();
      trigger?.focus?.({ preventScroll: true });
    };
  }, []);

  function renderItem({ key, label, onPress }) {
    const [route, icon] = destinations[key];
    const title = key === "About" ? "Our Story" : label;
    return (
      <StoreLink key={key} href={webHref(route)} onNavigate={onPress}
        aria-label={key === "Cart" && totalItems ? `Cart, ${totalItems} ${totalItems === 1 ? "item" : "items"}` : title}
        aria-current={routeMatchesNav(key, currentRouteName) ? "page" : undefined}>
        <Ionicons name={icon} size={20} color="currentColor" />
        {title}
        {key === "Cart" && totalItems > 0 && <span className="zv-drawer-count">{totalItems}</span>}
      </StoreLink>
    );
  }

  return renderWebPortal(
    <dialog className="zv-drawer zv-nav-theme" data-dark={isDark} ref={dialog}
      aria-label="Zeevan menu" aria-modal="true" id="zv-store-menu"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="zv-drawer-panel">
        <div className="zv-drawer-top">
          <StoreWordmark isDark={isDark} onHome={onLogoPress} />
          <button type="button" onClick={onClose} aria-label={KANKREG_HEADER.menuCloseA11y}>
            <Ionicons name="close-outline" size={26} color="currentColor" />
          </button>
        </div>
        <div className="zv-drawer-scroll">
          <HeaderSearch onSearch={onSearch} />
          <CategoryLinks visit={onShop} />
          <nav aria-label="Main">
            {items.filter(({ key }) => destinations[key]).map(renderItem)}
          </nav>
        </div>
        <div className="zv-drawer-foot">
          <StoreLink href={webHref(isAuthenticated ? "Profile" : "Login")}
            onNavigate={isAuthenticated ? onAccount : onSignIn}
            aria-label={isAuthenticated ? KANKREG_HEADER.accountLabel : KANKREG_HEADER.signInLabel}
            aria-current={routeMatchesNav("Account", currentRouteName) ? "page" : undefined}>
            <Ionicons name="person-outline" size={20} color="currentColor" />
            <span>{displayName || (isAuthenticated ? "My account" : KANKREG_HEADER.signInLabel)}</span>
            <Ionicons name="arrow-forward" size={19} color="currentColor" />
          </StoreLink>
        </div>
      </div>
    </dialog>
  );
}

injectWebCssOnce("zeevan-drawer", `
dialog.zv-drawer {
  --pad: clamp(16px, 5vw, 24px);
  position: fixed; inset: 0; margin: 0; padding: 0; border: 0;
  width: 100%; max-width: none; max-height: none;
  height: 100%; height: 100dvh; background: transparent; overflow: hidden;
}
.zv-drawer::backdrop { background: #0e211a73; backdrop-filter: blur(4px); }
.zv-drawer-panel {
  width: min(392px, 91vw); height: 100%; background: var(--nav-paper);
  display: grid; grid-template-rows: auto minmax(0, 1fr) auto;
  box-shadow: 14px 0 50px #0d251c38;
}
.zv-drawer-top {
  display: flex; align-items: center; justify-content: space-between;
  padding: calc(14px + env(safe-area-inset-top)) var(--pad) 14px;
}
.zv-drawer-top .zv-wordmark { width: 111px; }
.zv-drawer-top .zv-wordmark svg { top: 10%; }
.zv-drawer-top button { margin-right: -7px; border-radius: 50%; }
.zv-drawer-top button:hover { background: var(--nav-tint); }
.zv-drawer-scroll {
  overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin;
  padding: 3px var(--pad) 16px;
}
.zv-drawer .zv-collections { margin: 17px 0 22px; }
.zv-drawer nav {
  border-top: 1px solid var(--nav-line); padding-top: 14px;
  display: grid; gap: 2px;
}
.zv-drawer nav a {
  justify-content: flex-start; gap: 15px; padding-inline: 13px; border-radius: 11px;
  min-height: clamp(46px, 6.25vh, 56px); transition: background .18s;
}
.zv-drawer nav a:hover { background: var(--nav-tint); }
.zv-drawer nav a[aria-current] { background: var(--nav-active); }
.zv-drawer nav a[aria-current]::after {
  content: ""; margin-left: auto; border-radius: 50%; width: 6px; height: 6px; background: var(--nav-gold);
}
.zv-drawer-count {
  margin-left: auto; border-radius: 22px; font-size: 12px; padding: 3px 9px;
  background: var(--nav-badge); color: var(--nav-number);
}
.zv-drawer nav a:has(.zv-drawer-count)::after { display: none; }
.zv-drawer-foot {
  padding: 15px var(--pad) calc(17px + env(safe-area-inset-bottom)); border-top: 1px solid var(--nav-line);
}
.zv-drawer-foot a {
  width: 100%; padding: 0 21px; min-height: 51px; gap: 12px; border-radius: 32px;
  background: var(--nav-badge); color: var(--nav-number);
}
.zv-drawer-foot a:hover { filter: brightness(1.1); }
.zv-drawer-foot span { flex: 1; overflow: hidden; text-overflow: ellipsis; }
@media (max-height: 740px) {
  .zv-drawer-top { padding-block: calc(6px + env(safe-area-inset-top)) 8px; }
  .zv-drawer .zv-collections { margin-block: 10px 14px; }
  .zv-drawer .zv-collection-tiles a { height: 72px; padding: 10px 12px; font-size: 18px; }
  .zv-drawer nav { padding-top: 10px; }
  .zv-drawer-foot { padding-block: 10px calc(10px + env(safe-area-inset-bottom)); }
  .zv-drawer-foot a { min-height: 46px; }
}
@media (max-height: 670px) {
  .zv-drawer .zv-collections { margin-block: 6px 12px; }
  .zv-drawer .zv-collections-title { margin-bottom: 3px; }
  .zv-drawer .zv-collection-tiles { grid-template-columns: repeat(4,minmax(0,1fr)); gap: 6px; }
  .zv-drawer .zv-collection-tiles a {
    padding: 0; flex-direction: column; align-items: center; gap: 5px;
    background: none; color: inherit; height: auto; font-size: 14px;
  }
  .zv-drawer .zv-collection-tiles img {
    position: static; width: min(100%, 60px); height: auto; aspect-ratio: 1; border-radius: 50%;
  }
  .zv-drawer .zv-collection-tiles a::after { display: none; }
  .zv-drawer nav { padding-top: 6px; gap: 0; }
  .zv-drawer nav a { min-height: 44px; }
  .zv-drawer-scroll { padding-bottom: 6px; }
}
@media (prefers-reduced-motion: no-preference) {
  .zv-drawer[open]::backdrop { animation: zv-veil .28s ease both; }
  .zv-drawer[open] .zv-drawer-panel { animation: zv-unfold .36s cubic-bezier(.18,.78,.22,1) both; }
  @keyframes zv-veil { from { opacity: 0; } to { opacity: 1; } }
  @keyframes zv-unfold { from { transform: translateX(-100%); } to { transform: none; } }
}
`);
