import { injectWebCssOnce } from "../../utils/injectWebCssOnce";
import { WEB_FONT_STACK_BODY, WEB_FONT_STACK_DISPLAY } from "../../theme/webTypography";

injectWebCssOnce("zeevan-home-shop", `
.z-home-shop, .z-home-help {
  --ink:#173d2a; --muted:#536255; --line:#dfe1d6; --on:#fffdf7; --paper:#fcfaf4; --card:#fffefa;
  color:var(--ink); font:400 16px/1.45 ${WEB_FONT_STACK_BODY};
  width:100%; min-width:0; overflow-wrap:anywhere; box-sizing:border-box;
}
.z-home-shop[data-dark=true], .z-home-help[data-dark=true] {
  --ink:#fffaed; --muted:#d6d8c8; --line:#44584a; --on:#163d29; --paper:#14241b; --card:#1d3025;
}
.z-home-shop *, .z-home-help * { box-sizing:border-box; }
.z-home-shop :is(button,a,select):focus-visible, .z-home-help :is(summary,a):focus-visible {
  outline:3px solid #bb8431; outline-offset:3px;
}
.z-home-shop header p { margin:7px 0 0; font-size:14px; color:var(--muted); }
.z-home-shop header a, .z-home-help a { display:inline-flex; align-items:center; gap:8px; min-height:44px;
  font-weight:700; text-decoration:none; color:inherit; white-space:nowrap; }
.z-home-shop header a:hover, .z-home-help a:hover { text-decoration:underline; text-underline-offset:5px; }
.z-home-shop .zpack h2 { font-weight:600; }
.z-home-shop .zpack-price { gap:0 5px; line-height:1.3; }
.z-home-shop .zpack-price small { flex-basis:100%; color:var(--muted); font-size:13px; font-weight:400; white-space:normal; }
.z-home-shop .zpack-row { margin-block:10px 14px; gap:6px; }
.z-home-shop .zpack-row > span { background:var(--paper); padding:6px 10px; border-radius:9px; }
.z-home-shop .zpack-row label { flex-shrink:0; }
.z-home-shop .zpack:not(.zpack-feature) .zpack-row { container-type:inline-size; }
@container (max-width:185px) {
  .z-home-shop .zpack-price { width:100%; }
  .z-home-shop .zpack-row label, .z-home-shop select { width:100%; }
  .z-home-shop .zpack-row > span { min-height:39px; display:flex; align-items:center; width:100%; }
}
.z-home-shop[data-compact=false] .zpack:not(.zpack-feature) { --pad:clamp(12px,1.6vw,24px); }
.z-home-filters { display:flex; flex-wrap:wrap; gap:7px; margin-bottom:20px; }
.z-home-filters button, .z-home-more { display:flex; align-items:center; justify-content:center; gap:9px;
  border:1px solid var(--line); color:inherit; cursor:pointer; font:600 15px ${WEB_FONT_STACK_BODY};
  border-radius:24px; padding:0 18px; background:transparent; min-height:42px; }
.z-home-filters button[aria-pressed=true] { background:var(--ink); color:var(--on); border-color:var(--ink); }
.z-home-more { margin:24px auto 0; padding-inline:22px; min-height:46px; }
.z-home-filters button:hover, .z-home-more:hover { border-color:var(--ink); }
.z-home-help { background:var(--paper); border-top:1px solid var(--line); }
.z-home-help > div { width:100%; max-width:1360px; margin:auto; padding:clamp(44px,5vw,78px) clamp(24px,5.6vw,80px);
  display:grid; grid-template-columns:2fr 3fr; gap:6%; }
.z-home-help h2 { margin:0 0 12px; letter-spacing:-.04em; text-wrap:balance;
  font:600 clamp(32px,3.3vw,48px)/1.1 ${WEB_FONT_STACK_DISPLAY}; }
.z-home-help details { border-bottom:1px solid var(--line); }
.z-home-help details:first-child { border-top:1px solid var(--line); }
.z-home-help summary { display:flex; align-items:center; justify-content:space-between; gap:15px; list-style:none;
  cursor:pointer; padding:19px 0; font-size:clamp(16px,1.5vw,20px); font-weight:600; }
.z-home-help summary::-webkit-details-marker { display:none; }
.z-home-help summary span { flex:none; display:grid; width:20px; place-items:center; }
.z-home-help summary span::before, .z-home-help summary span::after {
  content:""; grid-area:1/1; width:16px; height:1.5px; background:currentColor;
}
.z-home-help details:not([open]) summary span::after { transform:rotate(90deg); }
.z-home-help p { color:var(--muted); margin:0 30px 20px 0; max-width:58ch; line-height:1.55; white-space:pre-line; }
@media(min-width:680px) {
  .z-home-shop .zpack-grid { grid-template-columns:repeat(4,minmax(0,1fr)); }
  .z-home-shop .zpack-grid:has(> :nth-child(3):last-child) { grid-template-columns:repeat(3,minmax(0,1fr)); }
  .z-home-shop .zpack-grid:has(> :nth-child(2):last-child) { grid-template-columns:repeat(2,minmax(0,1fr)); max-width:740px; }
}
@media(min-width:680px) and (max-width:820px) {
  .z-home-shop .zpack-grid { gap:10px; }
  .z-home-shop .zpack:not(.zpack-feature) { --pad:9px; }
  .z-home-shop .zpack:not(.zpack-feature) h2 { font-size:17px; }
  .z-home-shop .zpack-price { font-size:18px; }
  .z-home-shop .zpack-qty, .z-home-shop .zpack button { font-size:14px; }
  .z-home-shop .zpack-qty button { width:35px; }
}
@media(max-width:899px) {
  .z-home-help > div { padding-inline:4vw; gap:4%; }
}
@media(max-width:759px) {
  .z-home-help > div { grid-template-columns:1fr; gap:18px; padding-block:32px 42px; }
  .z-home-help header { display:flex; justify-content:space-between; gap:10px; align-items:center; flex-wrap:wrap; }
  .z-home-help h2 { font-size:clamp(23px,6.45vw,31px); margin:0; }
  .z-home-help summary { padding:16px 0; }
  .z-home-help p { font-size:15px; }
  .z-home-help a { font-size:14px; }
}
@media(max-width:679px) {
  .z-home-shop { padding:16px 0 20px; }
  .z-home-shop header p { margin-top:4px; font-size:13px; }
  .z-home-shop header a { gap:5px; }
  .z-home-filters { gap:5px; margin-bottom:14px; }
  .z-home-filters button { font-size:14px; min-height:40px; padding-inline:10px; }
  .z-home-help > div { padding-inline:max(16px,4.6vw); }
}
@media(max-width:419px) {
  .z-home-shop .zpack:not(.zpack-feature) { --pad:9px; }
  .z-home-shop .zpack-row { margin-block:6px 9px; }
  .z-home-shop .zpack-price small { font-size:12px; }
}
`);
