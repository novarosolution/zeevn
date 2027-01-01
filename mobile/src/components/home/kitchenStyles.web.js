import { WEB_FONT_STACK_BODY, WEB_FONT_STACK_DISPLAY } from "../../theme/webTypography";
import { injectWebCssOnce } from "../../utils/injectWebCssOnce";

injectWebCssOnce("zeevan-kitchen", `
.zk-kitchen, .zk-dialog {
  --paper:#fcf6e9; --ink:#173d2a; --body:#4c5648; --rule:#dcd7c4; --gold:#8c581a;
  color:var(--ink); background:var(--paper); font:400 16px/1.48 ${WEB_FONT_STACK_BODY};
  box-sizing:border-box; overflow-wrap:anywhere;
}
.zk-kitchen[data-dark=true], .zk-dialog[data-dark=true] {
  --paper:#1b2f24; --ink:#fffaed; --body:#e2e5d8; --rule:#ffefcb40; --gold:#f4cf8e;
}
.zk-kitchen, .zk-kitchen *, .zk-dialog * { box-sizing:border-box; }
.zk-kitchen { width:100%; margin-block:clamp(40px,5.2vw,80px); }
.zk-inner { max-width:1360px; margin:auto; padding:clamp(40px,4.8vw,72px) clamp(24px,5.6vw,80px); }
.zk-label, .zk-line { text-transform:uppercase; color:var(--gold); font-size:12px; font-weight:700; letter-spacing:.16em; }
.zk-label { display:flex; gap:10px; align-items:center; }
.zk-label .zv-sprig { width:28px; color:inherit; }
.zk-kitchen h2, .zk-dialog h2 { font:600 clamp(32px,3.2vw,46px)/1.1 ${WEB_FONT_STACK_DISPLAY};
  margin:12px 0 clamp(24px,2.5vw,38px); text-wrap:balance; letter-spacing:-.045em; }
.zk-menu { display:grid; grid-template-columns:1.12fr 1fr; column-gap:clamp(24px,4vw,66px); }
.zk-dish, .zk-close { display:flex; align-items:center; border:0; padding:0; min-width:0; color:inherit;
  background:transparent; font:inherit; text-align:left; cursor:pointer; }
.zk-dish:focus-visible, .zk-dialog :is(a,button):focus-visible { outline:3px solid #c38a35; outline-offset:4px; }
.zk-photo { display:block; position:relative; flex:none; overflow:hidden; background:#765132; }
.zk-photo img, .zk-cover img { position:absolute; inset:0; display:block; width:100%; height:100%; object-fit:cover; }
.zk-copy { display:flex; flex-direction:column; min-width:0; gap:6px; }
.zk-name { font:600 clamp(22px,2vw,30px)/1.14 ${WEB_FONT_STACK_DISPLAY}; letter-spacing:-.035em; text-wrap:balance; }
.zk-time { display:flex; align-items:center; gap:6px; font-size:15px; line-height:1.4; color:var(--body); }
.zk-time i { background:currentColor; width:3px; height:3px; border-radius:50%; margin:0 4px; }
.zk-arrow { flex:none; display:grid; place-items:center; border-radius:50%; width:42px; height:42px;
  border:1px solid var(--rule); margin-left:auto; }
.zk-arrow > * { transform:rotate(-35deg); }
.zk-feature { position:relative; border-radius:22px; overflow:hidden; isolation:isolate; grid-row:span 3;
  align-items:flex-end; padding:clamp(22px,2.6vw,40px); gap:14px; color:white; --gold:#ffdf9d; --body:#fffaf0; }
.zk-feature .zk-photo, .zk-feature .zk-photo::after { position:absolute; inset:0; z-index:-1; }
.zk-feature .zk-photo::after { content:""; z-index:0; background:linear-gradient(0deg,#160e06eb,#1d120545 51%,transparent 77%); }
.zk-feature .zk-name { font-size:clamp(32px,3vw,46px); }
.zk-feature .zk-arrow { width:50px; height:50px; background:#fffcf2; color:#173d2a; border:0; }
.zk-row { gap:clamp(15px,1.8vw,30px); padding-block:clamp(16px,1.65vw,26px); }
.zk-row + .zk-row { border-top:1px solid var(--rule); }
.zk-feature + .zk-row { padding-top:0; }
.zk-row:last-child { padding-bottom:0; }
.zk-row .zk-photo { width:30%; aspect-ratio:1.28; border-radius:14px; }
.zk-row .zk-line { font-size:11px; }
.zk-hero { position:absolute; bottom:clamp(20px,2vw,32px); right:max(calc((100% - 1200px)/2),var(--gutter));
  padding:7px 15px 7px 7px; gap:11px; color:#183c2b; background:#fffdf4f2; --gold:#83511a;
  box-shadow:0 3px 20px #341f092b; border-radius:40px; backdrop-filter:blur(10px); }
.zk-hero .zk-photo { width:48px; height:48px; border-radius:50%; }
.zk-hero .zk-copy { gap:2px; }
.zk-hero .zk-line { font-size:10px; letter-spacing:.12em; }
.zk-hero .zk-name { font-size:17px; letter-spacing:-.025em; }
.zk-hero .zk-arrow { width:23px; height:23px; border:none; }
.zk-dialog { width:min(94vw,930px); max-width:100%; max-height:none; padding:0; border:none; border-radius:22px; margin:auto; }
.zk-dialog::backdrop { background:rgba(6,21,12,.68); backdrop-filter:blur(6px); }
.zk-book { position:relative; }
.zk-close { position:absolute; right:12px; top:12px; background:#fffdf5; color:#173d2a; border-radius:50%;
  justify-content:center; width:44px; height:44px; box-shadow:0 2px 8px #2e210e21; z-index:2; }
.zk-scroll { display:grid; grid-template-columns:39% 1fr; max-height:88vh; max-height:88dvh; overflow:auto; overscroll-behavior:contain; }
.zk-cover { position:sticky; top:0; height:100%; max-height:88vh; max-height:88dvh; background:#765132; }
.zk-dialog article { padding:40px clamp(28px,3.3vw,48px); }
.zk-dialog h2 { margin:16px 0 10px; font-size:clamp(30px,3.1vw,40px); }
.zk-dialog h3 { font:600 22px/1.2 ${WEB_FONT_STACK_DISPLAY}; letter-spacing:-.03em; margin:24px 0 12px; }
.zk-dialog ul, .zk-dialog ol { color:var(--body); margin:0; padding-left:21px; }
.zk-dialog li { padding-left:5px; margin:6px 0; }
.zk-dialog li::marker { color:var(--gold); font-weight:700; }
.zk-dialog ol li + li { margin-top:12px; }
.zk-dialog a { margin-top:18px; display:inline-flex; align-items:center; gap:18px; font-weight:700;
  text-decoration:none; color:var(--paper); background:var(--ink); border-radius:30px; padding:13px 24px; }
@media(hover:hover) {
  .zk-dish:hover .zk-photo img { transform:scale(1.055); }
  .zk-dish:hover .zk-arrow { background:#173d2a; color:#fffdf5; }
  .zk-hero:hover { background:#fffdf5; }
  .zk-dialog a:hover { text-decoration:underline; text-underline-offset:4px; }
}
@media(prefers-reduced-motion:no-preference) {
  .zk-photo img { transition:transform .55s cubic-bezier(.22,.75,.23,1); }
  .zk-arrow { transition:background .25s, color .25s; }
  .zk-dialog[open] { animation:zk-open .23s ease-out; }
  @keyframes zk-open { from { opacity:0; transform:translateY(10px); } }
}
@media(min-width:760px) and (max-height:800px) {
  .zk-dialog article { padding-block:26px; font-size:15px; }
  .zk-dialog h3 { margin:18px 0 9px; }
  .zk-dialog h2 { margin:12px 0 7px; font-size:32px; }
  .zk-dialog ol li + li { margin-top:8px; }
  .zk-dialog a { margin-top:12px; }
}
@media(max-width:899px) {
  .zk-inner { padding-inline:4vw; }
  .zk-menu { grid-template-columns:1fr 1.1fr; }
  .zk-time { font-size:14px; gap:5px; }
  .zk-arrow { width:36px; height:36px; }
  .zk-row .zk-photo { aspect-ratio:1; }
  .zk-feature .zk-arrow { width:40px; height:40px; }
  .zk-row .zk-name { font-size:20px; }
}
@media(min-width:680px) and (max-width:759px) {
  .zk-menu { column-gap:18px; }
  .zk-row { gap:10px; }
  .zk-row .zk-arrow { width:30px; height:30px; }
  .zk-row .zk-name { font-size:18px; }
  .zk-time { font-size:13px; }
  .zk-feature .zk-name { font-size:26px; }
}
@media(max-width:679px) {
  .zk-kitchen { margin-block:14px 8px; }
  .zk-inner { padding-block:30px; }
  .zk-menu { grid-template-columns:1fr; }
  .zk-kitchen h2 { font-size:clamp(26px,6.8vw,33px); margin:10px 0 20px; }
  .zk-label { font-size:11px; }
  .zk-feature { aspect-ratio:1.5; width:100%; max-height:330px; grid-row:auto; padding:18px; border-radius:17px; }
  .zk-feature .zk-name { font-size:clamp(22px,6.2vw,30px); }
  .zk-feature + .zk-row { padding-top:20px; }
  .zk-row { padding-block:14px; gap:13px; }
  .zk-copy { gap:5px; }
  .zk-row .zk-photo { width:min(29%,144px); aspect-ratio:1.14; border-radius:12px; }
  .zk-line, .zk-row .zk-line { font-size:10px; letter-spacing:.12em; }
  .zk-time { font-size:13px; }
}
@media(max-width:759px) {
  .zk-dialog { border-radius:18px; width:min(94vw,510px); }
  .zk-scroll { display:block; max-height:90vh; max-height:90dvh; }
  .zk-cover { position:relative; height:clamp(138px,46vw,240px); }
  .zk-dialog article { padding:24px 22px 30px; font-size:15px; }
  .zk-dialog h2 { margin:10px 0; }
}
@media(max-width:679px) {
  .zk-inner { padding-inline:max(16px,4.6vw); }
  .zk-hero { bottom:10px; right:var(--gutter); gap:7px; padding:5px 10px 5px 5px; }
  .zk-hero .zk-photo { width:34px; height:34px; }
  .zk-hero .zk-name { display:none; }
  .zk-hero .zk-line { font:700 13px ${WEB_FONT_STACK_BODY}; text-transform:none; letter-spacing:0; color:inherit; }
  .zk-hero .zk-arrow { width:22px; }
}
@media(max-width:365px) {
  .zk-row .zk-name { font-size:17px; }
  .zk-row { gap:10px; }
  .zk-row .zk-arrow { border:none; width:27px; }
  .zk-time i { margin:0 1px; }
}
`);
