import React, { useEffect, useRef, useState } from "react";
import { useIsFocused } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { injectWebCssOnce } from "../utils/injectWebCssOnce";
import { pageLabel } from "../navigation/webPaths";
import { WEB_FONT_STACK_BODY } from "../theme/webTypography";

injectWebCssOnce("zv-web-route", `
.zv-route {display:flex;flex:1 1 0%;flex-direction:column;min-width:0;min-height:0;width:100%;position:relative}
.zv-route:focus {outline:none}
.zv-route :is(input,textarea,button,a,select,[role=button],[tabindex]) {scroll-margin-block:94px 76px}
.zv-route :is(a,button,[role=button],[role=tab],[role=link],[role=checkbox],[role=radio]):focus-visible,
.zv-skip:focus-visible {outline:3px solid #af7423;outline-offset:2px;box-shadow:0 0 0 2px white}
.zv-skip,.zv-to-top {
  position:absolute;z-index:100000;cursor:pointer;background:#1c4432;color:#fff;
  border:1px solid #ffffff8c;box-shadow:0 4px 18px #16392730;font:600 15px/1.4 ${WEB_FONT_STACK_BODY};
}
.zv-skip {top:6px;left:10px;transform:translateY(-150%);border-radius:10px;padding:12px 18px}
.zv-skip:focus {transform:none}
.zv-to-top {height:44px;width:44px;border-radius:50%;right:clamp(16px,2.5vw,40px);
  bottom:calc(24px + env(safe-area-inset-bottom));display:flex;align-items:center;justify-content:center;z-index:45}
.zv-to-top:hover {background:#306043}
.zv-route :is(input,textarea,select)[aria-invalid=true] {text-decoration-color:#993728}
@media(max-width:760px) {.zv-to-top{bottom:calc(84px + env(safe-area-inset-bottom))}}
`);

export function SkipNavigation() {
  return (
    <button className="zv-skip" type="button" onClick={() => {
      const main = document.getElementById("zeevan-main");
      if (!main) return;
      const focus = main.querySelector("h1,[role=heading]") || main;
      if (!focus.hasAttribute("tabindex")) focus.setAttribute("tabindex", "-1");
      focus.focus({ preventScroll: true });
      if (focus !== main) focus.scrollIntoView({ block: "nearest" });
    }}>Skip to content</button>
  );
}

const hideTop = new Set(["Cart", "Checkout", "YoupiCheckout", "Product", "PickLocation", "DeliveryDashboard"]);

export default function WebRouteFrame({ route, children }) {
  const active = useIsFocused();
  const scroll = useRef(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!active) setShow(false);
  }, [active]);
  const handleScroll = (event) => {
    const el = event.target;
    if (!active || el.clientHeight < 250 || el.clientWidth < event.currentTarget.clientWidth * 0.7) return;
    scroll.current = el;
    const next = el.scrollTop > Math.max(540, el.clientHeight);
    if (next !== show) setShow(next);
  };
  return (
    <main className="zv-route" id={active ? "zeevan-main" : undefined}
      tabIndex={-1} aria-label={pageLabel(route.name)} onScrollCapture={handleScroll}>
      {children}
      {show && !hideTop.has(route.name) &&
        <button type="button" className="zv-to-top" aria-label="Back to top" title="Back to top"
          onClick={(event) => {
            event.currentTarget.closest("main")?.focus({ preventScroll: true });
            scroll.current?.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
          }}>
          <Ionicons name="arrow-up" size={22} color="#fff" />
        </button>}
    </main>
  );
}
