import { injectWebCssOnce } from "../../utils/injectWebCssOnce";
import { WEB_FONT_STACK_BODY, WEB_FONT_STACK_DISPLAY } from "../../theme/webTypography";

injectWebCssOnce("zeevan-product-overview", `
.zpd {
  --ink: #173d2a; --second: #555d50; --accent: #875319; --rule: #233d2b35; --picked: #f3f7ee;
  --brand: #163d29; --cta: #fffdf7;
  color: var(--ink); font: 400 16px/1.5 ${WEB_FONT_STACK_BODY}; width: 100%;
}
.zpd[data-dark=true] {
  --ink: #fff8e9; --second: #d3d4c6; --accent: #f0c579; --rule: #fff6df45; --picked: #243d2c;
  --brand: #f1cd84; --cta: #102e20;
}
.zpd *, .zpd *::before { box-sizing: border-box; }
.zpd nav { display: flex; align-items: center; gap: 12px; padding: 8px 0 15px; font-size: 14px; color: var(--second); }
.zpd nav a { text-decoration: none; color: inherit; padding: 6px 0; }
.zpd nav a:hover { text-decoration: underline; }
.zpd nav [aria-current] { font-weight: 600; color: var(--ink); white-space: nowrap; text-overflow: ellipsis; overflow: hidden; }
.zpd button { appearance: none; border: 0; color: inherit; background: none; font: inherit; cursor: pointer; padding: 0; }
.zpd button:disabled { cursor: default; }
.zpd :is(a,button,summary):focus-visible, .zpd label:has(input:focus-visible) {
  outline: 3px solid var(--accent); outline-offset: 3px;
}
.zpd-columns { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: clamp(30px,5vw,74px); align-items: start; }
.zpd-gallery { min-width: 0; }
.zpd-frame { position: relative; border-radius: 24px; overflow: hidden; background: radial-gradient(ellipse at 60% 28%,#fffdf8,#f6ecd8);
  color: #173d2a; aspect-ratio: 1; width: 100%; display: grid; place-items: center; }
.zpd-gallery[data-line=ghee] .zpd-frame { aspect-ratio: 1.095; }
.zpd .zpd-photo { position: absolute; inset: 0; width: 100%; height: 100%; display: grid; place-items: center; cursor: zoom-in; touch-action: pan-y pinch-zoom; }
.zpd-photo img { width: 92%; height: 92%; position: absolute; mix-blend-mode: multiply; object-fit: contain; }
.zpd-photo[data-scene=true] img { width: 100%; height: 100%; object-fit: cover; mix-blend-mode: normal; }
.zpd-photo:disabled img { filter: blur(9px); }
.zpd-photo:focus-visible { outline-offset: -5px !important; }
.zpd-photo span, .zpd dialog button {
  position: absolute; right: 16px; top: 16px; display: grid; place-items: center; border-radius: 50%;
  background: #fffffff2; color: #173d2a; height: 43px; width: 43px; box-shadow: 0 2px 12px #3b280f13;
}
.zpd-badge { pointer-events: none; position: absolute; top: 17px; left: 17px; max-width: 75%; padding: 6px 14px;
  font-weight: 700; font-size: 12px; background: #173d2a; color: white; border-radius: 30px; }
.zpd-photos { display: flex; flex-wrap: wrap; gap: 14px; padding: 17px 3px 3px; }
.zpd-photos button { border-radius: 13px; overflow: hidden; width: min(16%,82px); aspect-ratio:1; background: #fcf5e9; }
.zpd-photos button[aria-pressed=true] { outline: 2px solid var(--ink); outline-offset: 2px; }
.zpd-photos button:hover { filter:brightness(.92); }
.zpd-photos img { display:block; width: 100%; height: 100%; object-fit: cover; }
.zpd-photos .zfilm-thumb { isolation:isolate; justify-content:center; background:#443a24; }
.zpd-photos .zfilm-thumb img { filter:brightness(.78); }
.zpd-photos .zfilm-play { box-shadow:0 1px 10px #27140349; }
.zpd dialog { border: 0; padding: 0; max-width: 94vw; border-radius: 20px; }
.zpd dialog::backdrop { background: #07180ec9; }
.zpd dialog button { top: 12px; right: 12px; z-index:1; }
.zpd dialog img { display: block; max-width: 94vw; max-height: 85vh; touch-action:pan-y pinch-zoom; }
.zpd-info { min-width: 0; padding-top: 4px; overflow-wrap: anywhere; }
.zpd-meta, .zpd-price, .zpd-trust, .zpd-note, .zpd-trust span, .zpd-stars {
  display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
}
.zpd-meta { justify-content: space-between; gap: 6px; }
.zpd-meta > span:first-child { display: inline-flex; align-items:center; gap:10px; font-size: 12px; color: var(--accent); text-transform: uppercase; font-weight: 700; letter-spacing: .16em; }
.zpd-meta i { width:26px; height:1px; background:currentColor; }
.zpd-stock { font-weight: 600; font-size: 13px; display: inline-flex; gap: 7px; align-items: center; }
.zpd-stock::before { content: ""; background: #b87c30; width: 7px; height: 7px; border-radius: 50%; }
.zpd-stock[data-available=true]::before { background: #54834d; }
.zpd h1 { font: 600 clamp(34px,3.8vw,58px)/1.09 ${WEB_FONT_STACK_DISPLAY}; margin: 14px 0; letter-spacing: -.045em; text-wrap: balance; }
.zpd-stars { margin: 12px 0; font-size: 15px; }
.zpd-price { color: var(--second); gap: 12px; }
.zpd-price strong { color: var(--ink); font-size: clamp(26px,2.4vw,34px); line-height: 1.25; font-weight: 700; letter-spacing: -.035em; }
.zpd-price b { color: var(--accent); font-size: 14px; }
.zpd-lead { margin: 15px 0 22px; color: var(--second); font-size: clamp(16px,1.27vw,18px); line-height: 1.52; text-wrap: pretty; }
.zpd fieldset { margin: 22px 0; min-width: 0; padding: 18px 0 0; border: 0; border-top: 1px solid var(--rule); }
.zpd legend { float:left; font-weight: 700; font-size: 16px; padding: 0; margin-bottom: 10px; }
.zpd-options { clear:both; display: grid; grid-template-columns: repeat(auto-fit,minmax(min(118px,46%),1fr)); gap: 12px; }
.zpd-options label { position: relative; display: flex; flex-direction: column; gap: 2px; border-radius: 14px;
  padding: 12px 16px; border: 1px solid var(--rule); cursor: pointer; font-weight: 700; font-size: 17px; }
.zpd-options label:hover { border-color: var(--ink); }
.zpd-options label[data-selected=true] { background: var(--picked); border-color: var(--ink); box-shadow: inset 0 0 0 .65px var(--ink); }
.zpd-options input { position: absolute; right: 12px; top: 14px; width: 16px; height: 16px; accent-color: #163d29; margin: 0; cursor: pointer; }
.zpd-options span { padding-right: 22px; }
.zpd-options small { color: var(--second); font-weight: 500; }
.zpd-options em { color: var(--accent); font-size: 13px; font-style: normal; }
.zpd-actions { display: flex; gap: 12px; margin-top: 22px; }
.zpd-actions > * { flex: 1; min-height: 53px; display: flex; align-items: center; justify-content: center;
  border-radius: 40px; gap: 11px; font-weight: 700 !important; }
.zpd-actions .zpd-add, .zpd-actions .zpd-go { color: var(--cta); background: var(--brand); }
.zpd-actions .zpd-add + .zpd-go, .zpd-qty { background: transparent; color: var(--ink); border: 1px solid var(--ink); }
.zpd-actions > button:hover { filter: brightness(1.25); }
.zpd-qty { justify-content: space-between; gap: 0; }
.zpd-qty button { font-size: 22px; min-width: 42px; height: 100%; flex: 1; }
.zpd-qty button:disabled { opacity: .45; }
.zpd-note { flex-wrap: nowrap; align-items: flex-start; margin: 18px 0; color: var(--second); font-size: 14px; }
.zpd-trust, .zpd details { padding: 16px 0; border-top: 1px solid var(--rule); font-size: 14px; }
.zpd-trust span { gap: 6px; }
.zpd summary { cursor: pointer; font-weight: 700; font-size: 16px; display:flex; align-items:center; justify-content:space-between; list-style:none; }
.zpd summary::-webkit-details-marker { display:none; }
.zpd summary::after { content:"+"; font:400 23px/1 system-ui; }
.zpd details[open] summary::after { content:"−"; }
.zpd-specs dl { margin:14px 0 0; }
.zpd-specs dl div { display:grid; grid-template-columns:1fr 2fr; gap:14px; padding:8px 0; }
.zpd-specs dt { color:var(--second); }
.zpd-specs dd { font-weight:600; margin:0; text-align:right; }
@media (min-width:1100px), (min-width:480px) and (max-width:759px) {
  .zpd-gallery:has(.zpd-photos) { display:grid; grid-template-columns:clamp(62px,6vw,82px) minmax(0,1fr); gap:14px; }
  .zpd-photos { grid-row:1; grid-column:1; align-content:start; padding:4px; }
  .zpd-photos button { width:100%; }
}
@media (max-width: 759px) {
  .zpd-columns { grid-template-columns: 1fr; gap: 22px; }
  .zpd nav { padding: 0 0 10px; font-size: 13px; gap: 9px; }
  .zpd-frame { border-radius: 18px; }
  .zpd-gallery { width:100%; max-width:540px; margin:auto; }
  .zpd-photos { gap: 10px; }
  .zpd-photos button { border-radius: 10px; }
  .zpd-photo span { width:38px; height:38px; top:12px; right:12px; }
  .zpd-info { display:flex; flex-direction:column; }
  .zpd-info > * { order:2; }
  .zpd-info > :is(.zpd-meta,h1,.zpd-stars,.zpd-price) { order:0; }
  .zpd-info fieldset { order:1; padding-top:0; border:none; margin:14px 0 0; }
  .zpd-info legend { margin-bottom:7px; font-size:14px; }
  .zpd-meta > span:first-child { font-size: 11px; }
  .zpd h1 { font-size: clamp(30px,8vw,40px); margin: 10px 0; }
  .zpd-lead { margin: 14px 0 0; }
  .zpd-actions { margin: 16px 0 0; }
  .zpd-options label { padding: 10px 12px; }
  .zpd-actions > * { min-height: 48px; gap: 6px; font-size: 15px; }
}
@media (min-width:370px) and (max-width:759px) {
  .zpd-options label { flex-direction:row; align-items:baseline; flex-wrap:wrap; gap:7px; padding:11px 35px 11px 12px; font-size:16px; }
  .zpd-options span { padding:0; }
}
@media (max-width:479px) {
  .zpd-photos { padding-top:13px; justify-content:center; }
  .zpd-photos button { width:min(16%,58px); }
}
@media (prefers-reduced-motion:no-preference) {
  .zpd-photo img { transition: transform .45s ease; animation:zpd-appear .32s ease-out; }
  @keyframes zpd-appear { from { opacity:.5; transform:scale(1.03); } }
  .zpd-options label, .zpd button { transition:background .2s, filter .2s, border-color .2s; }
  @media (hover:hover) { .zpd-photo:hover:not(:disabled) img { transform: scale(1.025); } }
}
`);
