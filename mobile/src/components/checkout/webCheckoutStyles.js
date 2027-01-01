import { injectWebCssOnce } from "../../utils/injectWebCssOnce";

injectWebCssOnce("zeevan-checkout", `
.zco { --gutter:clamp(22px,5.6vw,80px); --pad:clamp(22px,2.3vw,34px) }
.zco-page { max-width:calc(1150px + 2 * var(--gutter)); padding:clamp(30px,3.2vw,50px) var(--gutter) 65px; margin:0 auto }
.zco .zco-icon { display:inline-flex; align-items:center; justify-content:center; flex:none; line-height:1 }
.zco header,.zco-row,.zco-actions,.zco dl div { display:flex; align-items:center; justify-content:space-between; gap:12px }
.zco header { margin-bottom:clamp(22px,2.3vw,35px) }
.zco h1 { outline:0; scroll-margin-top:32px }
.zco h2 { font-size:clamp(23px,2vw,29px) }
.zco ol,.zco li,.zco ol b { display:flex; align-items:center; gap:9px; padding:0; margin:0 }
.zco ol { list-style:none; font-size:15px; font-weight:600; color:var(--ink) }
.zco ol b { width:29px; height:29px; border-radius:50%; background:var(--btn); color:var(--onbtn); justify-content:center; font-size:14px }
.zco ol li+li:before { content:""; width:clamp(32px,5vw,84px); height:1px; background:var(--stroke); margin-inline:6px }
.zco ol li+li:not([aria-current]) { color:var(--muted); font-weight:400 }
.zco ol li+li:not([aria-current]) b { border:1px solid var(--stroke); background:transparent; color:var(--muted) }
.zco .zco-notice { color:var(--gold); margin:-6px 0 24px; font-size:15px; display:flex; gap:8px; align-items:center }
.zco-layout { display:grid; grid-template-columns:minmax(0,1.58fr) minmax(335px,1fr); align-items:start;
  grid-template-areas:"fields summary" "actions summary" ". summary"; grid-template-rows:auto auto 1fr;
  column-gap:clamp(38px,6.4vw,100px) }
.zco-main { grid-area:fields; min-width:0; animation:zco-enter .32s ease-out }
.zco-main :is(form,.zco-methods) { animation:zco-enter .32s ease-out }
@keyframes zco-enter { from { opacity:.6; transform:translateY(5px) } to { opacity:1; transform:translateY(0) } }
.zco .zco-row { flex-wrap:wrap; gap:4px 10px }
.zco .zco-link,.zco-summary a { font-size:15px; text-decoration:underline; text-decoration-color:var(--gold); text-underline-offset:4px }
.zco .zco-link:hover,.zco-summary a:hover { color:var(--gold) }
.zco-fields { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:16px 18px; margin-top:18px }
.zco .zf-input input { height:46px }
.zco .zf-field { gap:6px }
.zco hr { border:0; border-top:1px solid var(--line); margin:28px 0 24px }
.zco-locate,.zco-types { display:flex; gap:10px; flex-wrap:wrap; align-items:center }
.zco-types { margin-top:14px }
.zco-locate { gap:0 22px; margin-top:4px }
.zco-locate button { font-size:15px; color:var(--gold) }
.zco-locate button:enabled:hover { text-decoration:underline }
.zco-types button { border-radius:50px; min-width:94px; padding:0 16px; font-size:15px; min-height:42px;
  border:1px solid var(--line); background:var(--field); transition:background .2s,border-color .2s }
.zco-types button:hover,.zco-types button[aria-pressed=true] { background:var(--tint); border-color:var(--ink) }
.zco-more { margin-top:14px }
.zco-more summary { color:var(--muted); display:inline-flex; align-items:center; font-weight:600; font-size:15px; gap:10px; min-height:44px; cursor:pointer }
.zco-more summary::-webkit-details-marker { display:none }
.zco-more[open] summary .zco-icon { transform:rotate(180deg) }
.zco-more .zco-fields { margin:8px 0 12px }
.zco [data-name=note] { grid-column:1/-1 }
.zco-delivery,.zco .zf-flash { display:flex; align-items:center; gap:10px; margin-top:16px; padding:12px 15px; border-radius:10px }
.zco-delivery { background:var(--tint); color:var(--ink); font-size:15px }
.zco .zf-flash button { margin-left:auto; min-width:36px }
.zco-address { margin-top:12px; color:var(--muted); overflow-wrap:anywhere }
.zco-address strong { font-size:18px; color:var(--ink) }
.zco-address p { margin-top:5px }
.zco-methods { display:grid; gap:12px; margin-top:20px }
.zco-methods label { display:flex; align-items:center; background:var(--field); border:1px solid var(--stroke);
  gap:15px; color:var(--ink); border-radius:15px; padding:17px 19px; cursor:pointer; transition:background .22s,border-color .22s }
.zco-methods [data-active=true] { background:var(--tint); border-color:var(--ink) }
.zco-methods [data-off=true] { cursor:default; opacity:.68 }
.zco-methods input { margin:0 0 0 auto; width:20px; height:20px; accent-color:var(--btn); flex:none }
.zco small { display:block; font-size:14px; color:var(--muted); margin-top:3px; line-height:1.4 }
.zco-summary { grid-area:summary; align-self:start; position:sticky; top:24px; min-width:0;
  background:var(--wash); border:1px solid var(--line); border-radius:22px; overflow:hidden; font-variant-numeric:tabular-nums }
.zco-view { background:url("/atelier/meadow-760.webp") center 51%/cover; aspect-ratio:2.7 }
.zco .zco-toggle { display:none }
.zco-detail { padding:calc(var(--pad) - 10px) var(--pad) var(--pad) }
.zco-summary h2 { font-size:clamp(21px,1.85vw,26px) }
.zco-summary ul { display:grid; gap:16px; margin:16px 0 21px; list-style:none }
.zco-summary li { display:grid; grid-template-columns:62px minmax(0,1fr) auto; align-items:center; gap:12px;
  font-size:15px; color:var(--ink); overflow-wrap:anywhere }
.zco-summary li>span { font-weight:600; white-space:nowrap }
.zco-photo { width:100%; aspect-ratio:1; display:grid; place-items:center; overflow:hidden; border-radius:12px; background:var(--paper) }
.zco-photo img { display:block; width:100%; height:100%; object-fit:cover }
.zco-coupon { margin-bottom:18px }
.zco-coupon form { display:flex; gap:8px }
.zco-coupon .zf-input { min-width:0; flex:1; gap:8px; padding-inline:10px }
.zco-coupon input:disabled { opacity:1 }
.zco-coupon button { padding:0 15px; font-size:15px; border:1px solid var(--stroke); background:var(--field); border-radius:12px }
.zco-coupon button:enabled:hover { border-color:var(--ink) }
.zco-coupon .zf-problem { display:block; margin-top:8px }
.zco dl { display:grid; gap:9px; color:var(--muted); border-block:1px solid var(--line); padding:17px 0 }
.zco dt { overflow-wrap:anywhere }
.zco dd { color:var(--body); font-weight:500 }
.zco-total { padding-top:18px; color:var(--ink); font-weight:600 }
.zco-total b { font:normal clamp(22px,2vw,29px)/1.25 var(--serif); letter-spacing:-.035em }
.zco-actions { grid-area:actions; border-top:1px solid var(--line); margin-top:16px; padding-top:22px; gap:16px;
  display:grid; grid-template-columns:auto minmax(0,1fr) }
.zco-actions .zf-flash { grid-column:1/-1; margin:0; justify-content:space-between }
.zco-page[data-review=true] .zco-actions { margin-top:32px }
.zco-actions a { color:var(--muted); font-size:15px; flex:none }
.zco-actions .zf-submit { max-width:310px; justify-self:end }
@media(max-width:1000px) {
  .zco { --gutter:3.8vw }
  .zco-layout { column-gap:28px }
  .zco-fields { gap:14px }
  .zco-summary li { grid-template-columns:52px minmax(0,1fr) auto; gap:9px }
}
@media(max-width:850px) {
  .zco { --gutter:clamp(16px,5vw,36px); --pad:20px }
  .zco-page { max-width:680px; padding-block:26px calc(22px + env(safe-area-inset-bottom)) }
  .zco header { flex-wrap:wrap; gap:14px; margin-bottom:20px }
  .zco .zco-notice { font-size:14px; margin:0 0 16px }
  .zco-layout { grid-template-columns:minmax(0,1fr); grid-template-areas:"summary" "fields" "actions"; grid-template-rows:auto; gap:20px }
  .zco-page[data-review=true] .zco-layout { grid-template-areas:"fields" "summary" "actions" }
  .zco-summary { position:static; border-radius:15px }
  .zco-summary[data-expanded=false] .zco-detail,.zco-view { display:none }
  .zco .zco-toggle { display:flex; justify-content:flex-start; gap:8px; padding:15px var(--pad); width:100%; font-size:15px }
  .zco-toggle b { margin-left:auto; text-align:right; white-space:nowrap }
  .zco-toggle small { font-size:12px; margin:0; font-weight:400 }
  .zco-page[data-review=false] .zco-summary h2 { display:none }
  .zco-page[data-review=false] .zco-detail { padding-top:0 }
  .zco-page[data-review=false] .zco-detail>.zco-row:first-child { justify-content:flex-end; border-top:1px solid var(--line) }
  .zco-summary ul { margin-top:6px }
  .zco-actions,.zco-page[data-review=true] .zco-actions { margin:0; padding-top:16px }
  .zco hr { margin:24px 0 22px }
}
@media(max-width:560px) {
  .zco { --pad:16px }
  .zco header { align-items:flex-start; flex-direction:column }
  .zco ol { font-size:14px }
  .zco ol b { width:25px; height:25px; font-size:13px }
  .zco ol li+li:before { width:44px }
  .zco-fields { margin-top:14px; gap:13px 12px }
  .zco .zf-field:not([data-name=city],[data-name=postalCode]) { grid-column:1/-1 }
  .zco .zco-row { gap:0 8px }
  .zco-types { gap:8px }
  .zco-types button { min-width:0; flex:1; padding-inline:6px }
  .zco-actions { grid-template-columns:1fr; gap:6px }
  .zco-actions a { order:1 }
  .zco-actions .zf-submit { max-width:none }
  .zco .zco-link { font-size:14px }
  .zco-more summary { font-size:14px }
  .zco .zco-toggle { gap:5px; font-size:14px }
  .zco .zco-toggle .zco-icon:first-child { display:none }
}
@media(max-width:380px) {
  .zco .zf-field { grid-column:1/-1 }
  .zco .zco-toggle { padding-inline:12px }
  .zco-summary li { grid-template-columns:45px minmax(0,1fr) auto; font-size:14px }
  .zco-locate { gap:0 12px }
  .zco-locate button { font-size:14px }
}
`);
