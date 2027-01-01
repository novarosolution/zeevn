import { injectWebCssOnce } from "../../utils/injectWebCssOnce";
import { WEB_FONT_STACK_BODY } from "../../theme/webTypography";

injectWebCssOnce("zeevan-auth", `
.zauth-page { display:grid; grid-template-columns:minmax(0,1fr) minmax(438px,1fr); min-height:100%; max-width:1720px; margin:auto }
.zauth-page figure { position:relative; overflow:hidden; isolation:isolate; background:#29402a; min-height:36vw }
.zauth-page img, .zauth-page figure:after { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; object-position:49% 51%; z-index:-2 }
.zauth-page figure:after { content:""; z-index:-1; background:linear-gradient(0deg,#0b2519e0,transparent 34%) }
.zauth-page figcaption { position:absolute; left:9%; right:6%; bottom:9%; color:#fffae9;
  font:normal clamp(36px,4.1vw,68px)/1.1 var(--serif); letter-spacing:-.04em }
.zauth-page figcaption span { display:flex; align-items:center; gap:12px; font:600 12px/1.4 ${WEB_FONT_STACK_BODY};
  letter-spacing:.18em; text-transform:uppercase; margin-bottom:14px; color:#ffe8b3 }
.zauth-page figcaption span:before { content:""; width:36px; height:1px; background:currentColor }
.zauth-content { display:flex; align-items:center; justify-content:center; min-width:0; padding:clamp(38px,6vh,80px) clamp(30px,5.2vw,96px) }
.zauth-inner { width:100%; max-width:418px; animation:zauth-arrive .44s cubic-bezier(.19,.9,.38,1) both }
@keyframes zauth-arrive { from { opacity:.4; transform:translateY(9px) } to { opacity:1; transform:translateY(0) } }
.zauth .zf-label::after { content:""; width:33px; height:1px; background:currentColor; opacity:.58 }
.zauth h1 { margin:14px 0 10px }
.zauth-intro { color:var(--muted); font-size:17px }
.zauth form { display:grid; gap:19px; margin:30px 0 12px }
.zauth .zf-input button { width:44px; margin-right:-11px; flex:none; color:var(--muted); border-radius:50% }
.zauth .zf-input button:hover { color:var(--ink); background:var(--tint) }
.zauth .zf-submit { margin-top:7px }
.zauth small { color:var(--muted); font-size:13px }
.zauth .zauth-switch { text-align:center; color:var(--muted); font-size:16px; margin-bottom:16px }
.zauth-switch a { text-decoration:underline; text-decoration-color:var(--gold); text-decoration-thickness:1px; margin-left:2px }
.zauth-switch a:hover { color:var(--gold) }
.zauth .zauth-back { border-top:1px solid var(--line); padding-top:16px; width:100%; color:var(--muted); font-size:15px; font-weight:500 }
.zauth-page[data-register=true] .zauth-content { padding-block:30px }
.zauth-page[data-register=true] form { gap:13px; margin-top:20px }
@media(max-width:799px),(max-width:1080px) and (orientation:portrait) {
  .zauth-page { display:block }
  .zauth-page figure { height:clamp(150px,46vw,248px); min-height:0 }
  .zauth-page img { object-position:50% 45% }
  .zauth-page figure:after,.zauth-page figcaption { display:none }
  .zauth-content,.zauth-page[data-register=true] .zauth-content { padding:28px clamp(20px,6.2vw,52px) calc(24px + env(safe-area-inset-bottom)) }
  .zauth h1 { font-size:clamp(34px,9.3vw,44px); margin:10px 0 6px }
  .zauth-intro { font-size:16px }
  .zauth form { margin:22px 0 8px; gap:16px }
  .zauth .zf-submit { margin-top:5px }
  .zauth .zauth-switch { margin-bottom:10px; font-size:15px }
  .zauth .zauth-back { padding-top:10px }
}
@media(min-width:560px) and (max-width:799px),(min-width:800px) and (max-width:1080px) and (orientation:portrait) {
  .zauth-page figure { height:38vw }
  .zauth-page img { object-position:50% 49% }
}
@media(max-height:570px) and (max-width:799px) { .zauth-page figure { display:none } }
`);
