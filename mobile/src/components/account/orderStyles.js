import { injectWebCssOnce } from "../../utils/injectWebCssOnce";

injectWebCssOnce("zeevan-account-orders", `
.zao-controls,.zao-actions,.zao-links,.zao-products li,.zao-bill dl div { display:flex; align-items:center; gap:12px; justify-content:space-between }
.zao-controls { flex-wrap:wrap }
.zao-controls [role=group] { display:flex; gap:2px; padding:4px; background:var(--wash); border-radius:14px }
.zao-controls button { padding:0 13px; font-size:15px; font-weight:500; min-height:40px; border-radius:11px; transition:background .18s }
.zao-controls button[aria-pressed=true] { color:var(--onbtn); background:var(--btn) }
.zao-controls button:hover:not([aria-pressed=true]) { background:var(--field) }
.zao-controls button small { margin:0; color:inherit; opacity:.8 }
.zao-controls .zf-input { flex:1; min-width:min(210px,100%); max-width:288px; gap:8px }
.zao-controls .zf-input input { height:46px }
.zao-list { display:grid; grid-template-columns:minmax(0,1fr); gap:18px }
.zac .zao-card { padding-block:21px 12px }
.zao-reference { color:var(--muted); font-size:15px; font-weight:500; font-variant-numeric:tabular-nums }
.zao-card .zac-order-line { margin:18px 0 20px }
.zao-card .zac-order-line>b { font-size:19px; color:var(--ink) }
.zao-card .zac-order-info strong { font:normal clamp(19px,1.6vw,24px)/1.25 var(--serif); letter-spacing:-.03em }
.zac .zao-trail { display:flex; padding:0; list-style:none; margin:26px 0 }
.zao-trail li { color:var(--muted); font-size:13px; position:relative; flex:1; padding-top:18px }
.zao-trail li:last-child { flex:0 0 auto }
.zao-trail li:before,.zao-trail li:not(:last-child):after { content:""; position:absolute; background:var(--line); top:0; left:0 }
.zao-trail li:not(:last-child):after { height:3px; width:100%; top:4px }
.zao-trail li:before { width:11px; height:11px; border-radius:50%; z-index:1 }
.zao-trail li:last-child:before { left:auto; right:0 }
.zao-trail li[data-done=true]:before,.zao-trail li[data-done=true]:not([aria-current]):after { background:var(--btn) }
.zao-trail li[aria-current] { color:var(--ink); font-weight:700 }
.zao-trail li[aria-current]:before { outline:4px solid var(--tint); background:var(--btn) }
.zao-actions,.zao-links { padding-top:10px; flex-wrap:wrap; border-top:1px solid var(--line) }
.zao-actions :is(button,a),.zao-links button { font-size:15px }
.zao-actions :is(button,a):last-child { color:var(--gold) }
.zao-actions button:hover,.zao-links button:hover { text-decoration:underline }
.zao-panel { border-top:1px solid var(--line); margin-top:10px; padding-block:20px 8px; animation:zac-in .25s ease-out }
.zao-products { list-style:none; display:grid; gap:14px }
.zao-products li>div { flex:1; min-width:0 }
.zao-products .zac-photo { width:53px; height:53px }
.zao-bill { background:var(--paper); border-radius:14px; display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr);
  align-items:start; gap:26px; padding:20px; margin-block:18px; font-size:15px }
.zao-bill address { margin-bottom:18px }
.zao-bill h3 { font-size:18px; margin-bottom:7px }
.zao-bill dl { display:grid; gap:8px; color:var(--muted); font-variant-numeric:tabular-nums }
.zao-bill dl div:last-of-type { font-weight:700; color:var(--ink); border-top:1px solid var(--line); padding-top:10px }
.zao-links { justify-content:flex-start; gap:0 20px }
.zao-card .zac-change { margin-top:18px }
.zao-empty { text-align:center; padding-block:46px; display:flex; align-items:center; flex-direction:column; gap:12px }
.zao-empty .zf-submit { max-width:230px; margin-top:10px }
@media(max-width:1140px) { .zao-controls .zf-input { max-width:none } }
@media(max-width:760px) {
  .zao-controls { flex-direction:column-reverse; align-items:stretch }
  .zao-controls [role=group] { justify-content:space-between }
  .zao-controls button { flex:1; padding-inline:6px }
  .zao-controls .zf-input input { height:44px }
}
@media(max-width:660px) {
  .zao-controls button { flex:auto; font-size:14px; gap:4px }
  .zao-controls button small { display:none }
  .zac .zao-card { padding-block:16px 8px }
  .zao-card .zac-row { gap:6px }
  .zao-reference { font-size:13px }
  .zao-card .zac-order-line { margin-block:16px }
  .zao-card .zac-order-line>b { font-size:16px }
  .zao-card .zac-order-info strong { font-size:18px }
  .zao-card .zac-order-info small { font-size:13px }
  .zao-trail li { font-size:0; padding-top:17px; flex:1 }
  .zao-trail li:first-child,.zao-trail li:last-child { font-size:12px }
  .zao-trail li:last-child { flex-basis:11px }
  .zao-trail li:last-child span { position:absolute; right:0; white-space:nowrap; width:max-content }
  .zac .zao-trail { margin:22px 0 12px }
  .zao-bill { grid-template-columns:minmax(0,1fr); gap:18px; padding:16px }
  .zao-actions { gap:2px; padding-top:6px }
  .zao-actions :is(a,button) { font-size:14px; gap:4px }
  .zao-products li { font-size:14px; gap:8px }
  .zao-products .zac-photo { width:44px; height:44px }
}
@media(max-width:360px) {
  .zao-controls button { padding-inline:4px; font-size:13px }
  .zao-card .zac-status { font-size:12px; padding:5px 7px }
  .zao-card .zac-status .zac-icon { display:none }
}
`);
