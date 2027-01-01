import { injectWebCssOnce } from "../../utils/injectWebCssOnce";
import { WEB_FONT_STACK_BODY, WEB_FONT_STACK_DISPLAY } from "../../theme/webTypography";

injectWebCssOnce("zeevan-shopping-bag", `
.zbag { --ink:#173d29; --muted:#596352; --rule:#233e2b2e; --paper:#faf6ed; --accent:#845519;
  --button:#183c29; --onbutton:#fffdf6; width:100%; max-width:1180px; margin:0 auto;
  padding:clamp(20px,3vw,48px) 0 clamp(42px,6vw,88px); color:var(--ink); font:400 16px/1.45 ${WEB_FONT_STACK_BODY}; }
.zbag[data-dark=true] { --ink:#fff9ec; --muted:#d3d6c6; --rule:#faf6ed42; --paper:#23362a;
  --accent:#f4ca84; --button:#f4ca84; --onbutton:#142e21; }
.zbag * { box-sizing:border-box; }
.zbag button, .zbag a { display:inline-flex; justify-content:center; align-items:center; gap:7px;
  border:0; color:inherit; font:inherit; background:none; padding:0; min-height:42px; cursor:pointer; text-decoration:none; }
.zbag button:disabled { opacity:.45; cursor:default; }
.zbag :is(a,button):focus-visible { outline:3px solid var(--accent); outline-offset:3px; }
.zbag header, .zbag dl div, .zbag-total { display:flex; align-items:center; justify-content:space-between; gap:12px; }
.zbag header { flex-wrap:wrap; margin-bottom:clamp(18px,2.6vw,32px); }
.zbag h1, .zbag h2 { font:600 clamp(36px,4vw,54px)/1.12 ${WEB_FONT_STACK_DISPLAY}; margin:0; letter-spacing:-.045em; }
.zbag h1 small { color:var(--muted); font:500 16px ${WEB_FONT_STACK_BODY}; letter-spacing:0; margin-left:6px; }
.zbag header a { font-size:15px; font-weight:700; }
.zbag header a:hover, .zbag h2 a:hover { text-decoration:underline; text-underline-offset:4px; }
.zbag-layout { display:grid; grid-template-columns:minmax(0,1.7fr) minmax(325px,1fr);
  align-items:start; gap:clamp(32px,5vw,80px); }
.zbag ul { list-style:none; margin:0; padding:0; border-top:1px solid var(--rule); }
.zbag-item { display:grid; grid-template-columns:clamp(110px,11vw,145px) 1fr auto; align-items:start;
  gap:12px clamp(16px,2vw,26px); padding:24px 0; border-bottom:1px solid var(--rule); }
.zbag .zbag-thumb { display:flex; align-self:start; grid-row:1 / 3; border-radius:16px; width:100%; aspect-ratio:1; background:#f6ecd8; overflow:hidden; }
.zbag img { width:100%; height:100%; object-fit:cover; display:block; }
.zbag-copy { min-width:0; }
.zbag-copy h2 { font-size:clamp(21px,1.9vw,26px); overflow-wrap:anywhere; }
.zbag-copy h2 a { min-height:0; display:inline; }
.zbag-copy > span { display:block; color:var(--muted); font-size:15px; margin-top:7px; }
.zbag-price { font-size:20px; letter-spacing:-.03em; font-variant-numeric:tabular-nums; }
.zbag-controls { grid-column:2 / 4; display:flex; align-items:center; justify-content:space-between; gap:4px; align-self:end; }
.zbag-step { display:flex; align-items:center; border:1px solid var(--rule); border-radius:30px; }
.zbag-step button { min-width:42px; font-size:21px; border-radius:50%; }
.zbag-step button:hover:not(:disabled) { background:var(--paper); }
.zbag-step output { text-align:center; min-width:24px; font-weight:700; }
.zbag .zbag-remove { color:var(--muted); min-width:42px; font-size:14px; }
.zbag .zbag-remove:hover { color:#b34530; }
.zbag aside { position:sticky; top:94px; background:var(--paper); border-radius:24px; padding:clamp(21px,2.35vw,34px); }
.zbag aside h2 { font-size:clamp(23px,2.2vw,30px); margin-bottom:22px; }
.zbag aside p { color:var(--muted); font-size:14px; }
.zbag aside [role=alert] { color:#b34225; }
.zbag dl { display:grid; gap:14px; margin:20px 0; }
.zbag dt { color:var(--muted); }
.zbag dd { margin:0; text-align:right; font-weight:600; }
.zbag-total { font-weight:700; font-size:17px; padding-top:17px; border-top:1px solid var(--rule); }
.zbag-total strong { font-size:clamp(23px,2vw,28px); letter-spacing:-.035em; }
.zbag .zbag-cta { background:var(--button); color:var(--onbutton); display:flex; min-height:52px; padding:0 22px;
  gap:14px; font-weight:700; width:100%; border-radius:32px; margin-top:22px; }
.zbag .zbag-cta:hover:not(:disabled) { filter:brightness(1.15); }
.zbag-demo { display:flex; align-items:start; gap:9px; font-size:14px; color:var(--muted); margin-top:18px; }
.zbag-empty { text-align:center; padding:8px 0; }
.zbag-empty h1 { margin-top:15px; }
.zbag-empty p { color:var(--muted); font-size:17px; margin:10px auto; }
.zbag-empty .zbag-cta { margin:22px auto 36px; width:fit-content; }
.zbag-empty nav { display:grid; grid-template-columns:repeat(4,1fr); gap:clamp(14px,2vw,28px); max-width:880px; margin:auto; }
.zbag-empty nav a { flex-direction:column; gap:10px; font:600 20px ${WEB_FONT_STACK_DISPLAY}; }
.zbag-empty nav img { aspect-ratio:1; height:auto; border-radius:16px; }
@media(max-width:835px){
  .zbag-layout { grid-template-columns:1fr; gap:24px; }
  .zbag { max-width:620px; }
  .zbag aside { position:static; }
  .zbag-item { padding:20px 0; }
}
@media(max-width:540px){
  .zbag header { gap:6px; margin-bottom:12px; }
  .zbag header a { font-size:13px; gap:4px; }
  .zbag h1 { font-size:31px; }
  .zbag h1 small { font-size:13px; margin-left:1px; }
  .zbag-item { grid-template-columns:clamp(78px,24vw,115px) 1fr auto; gap:9px 12px; }
  .zbag .zbag-thumb { border-radius:12px; }
  .zbag-copy h2, .zbag-price { font-size:18px; line-height:1.19; }
  .zbag-copy > span { font-size:13px; margin-top:5px; }
  .zbag .zbag-remove { justify-content:end; font-size:13px; gap:4px; }
  .zbag-step button { min-width:38px; min-height:39px; }
  .zbag-step output { min-width:21px; }
  .zbag aside { border-radius:18px; padding:20px; }
  .zbag aside h2 { margin-bottom:16px; }
  .zbag dl { margin:16px 0; gap:10px; font-size:15px; }
  .zbag-total { font-size:16px; }
  .zbag-empty nav { grid-template-columns:repeat(2,1fr); gap:18px 14px; }
  .zbag-empty nav a { font-size:17px; }
}
@media(max-width:380px){
  .zbag .zbag-remove span { display:none; }
  .zbag header a { font-size:12px; }
  .zbag-item { column-gap:9px; }
  .zbag-price, .zbag-copy h2 { font-size:16px; }
}
@media(prefers-reduced-motion:no-preference){
  .zbag-item, .zbag-empty { animation:zbag-in .3s ease-out; }
  @keyframes zbag-in { from { opacity:.5; transform:translateY(8px); } }
  .zbag a img { transition:transform .4s ease; }
  .zbag a:hover img { transform:scale(1.03); }
}
`);
