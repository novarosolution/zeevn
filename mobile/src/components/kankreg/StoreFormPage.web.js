import React from "react";
import { useWindowDimensions } from "react-native";
import { useTheme } from "../../context/ThemeContext";
import { getWebHeaderHeight } from "../../theme/web";
import { WEB_FONT_STACK_BODY, WEB_FONT_STACK_DISPLAY } from "../../theme/webTypography";
import { injectWebCssOnce } from "../../utils/injectWebCssOnce";

export default function StoreFormPage({ children, className }) {
  const { width } = useWindowDimensions();
  const { isDark } = useTheme();
  return (
    <div className={"zform " + className} data-dark={isDark}
      style={{ marginTop: getWebHeaderHeight(width) + 1 }}>
      {children}
    </div>
  );
}

injectWebCssOnce("zeevan-store-forms", `
.zform {
  --ink:#173d2a; --body:#2c3c32; --muted:#5e695e; --gold:#8a591a; --line:#dfdfd2; --stroke:#c7cfc3;
  --paper:#fcfaf4; --field:#fffefa; --wash:#f4f1e7; --tint:#eff5ec; --error:#9d3424; --alert:#fff1e9;
  --btn:#173e2b; --onbtn:#fffff6; --focus:#40794c; --serif:${WEB_FONT_STACK_DISPLAY};
  flex:1 1 0%; min-height:0; min-width:0; overflow:auto; background:var(--paper); color:var(--body);
  font:400 16px/1.45 ${WEB_FONT_STACK_BODY}; scrollbar-gutter:auto; text-align:left;
}
.zform[data-dark=true] {
  color-scheme:dark; --ink:#fbf7e9; --body:#f1f3ea; --muted:#c0c9be; --gold:#edc581;
  --line:#42574a; --stroke:#667d6d; --paper:#14241b; --field:#1d3025; --wash:#27372b;
  --tint:#2d4535; --error:#ffb49b; --alert:#47261f; --btn:#f2ce89; --onbtn:#173220; --focus:#ecc681;
}
.zform *, .zform *::before, .zform *::after { box-sizing:border-box }
.zform :is(h1,h2,h3,p,figure,ul,dl,dd,fieldset) { margin:0; padding:0; border:0; min-width:0 }
.zform :is(h1,h2,h3) { color:var(--ink); font:normal 26px/1.16 var(--serif); letter-spacing:-.035em }
.zform h1 { font-size:clamp(34px,3.75vw,56px); letter-spacing:-.048em }
.zform a,.zform button { display:inline-flex; align-items:center; justify-content:center; gap:7px;
  font:inherit; font-weight:600; color:var(--ink); cursor:pointer; text-decoration:none;
  padding:0; border:0; background:none; min-height:44px; text-underline-offset:4px; touch-action:manipulation }
.zform a:hover { text-decoration:underline }
.zform button:disabled,.zform input:disabled { cursor:default; opacity:.64 }
.zform .zf-submit { width:100%; border-radius:50px; min-height:54px; padding:12px 20px; font-size:17px;
  background:var(--btn); color:var(--onbtn); gap:12px; transition:transform .2s,box-shadow .25s,filter .25s }
.zform .zf-submit:enabled:hover { box-shadow:0 7px 20px #0e281a25; filter:brightness(1.12); transform:translateY(-1px) }
.zform .zf-submit:enabled:active { transform:translateY(1px) }
.zform .zf-field { min-width:0; display:flex; flex-direction:column; gap:7px }
.zform .zf-field label { color:var(--ink); font-size:15px; font-weight:600 }
.zform .zf-input { display:flex; align-items:center; gap:12px; color:var(--muted); background:var(--field);
  border:1px solid var(--stroke); border-radius:12px; padding:0 15px; transition:box-shadow .22s,border-color .22s }
.zform .zf-input:focus-within { border-color:var(--focus); box-shadow:0 0 0 3px color-mix(in srgb,var(--focus) 14%,transparent); color:var(--ink) }
.zform .zf-field[data-error=true] .zf-input { border-color:var(--error) }
.zform .zf-input input { width:100%; min-width:0; height:50px; color:var(--body); background:none;
  border:0; font:inherit; font-size:16px; padding:0; outline:none; box-shadow:none; border-radius:6px }
.zform .zf-input input::placeholder { color:var(--muted); opacity:.85 }
.zform .zf-problem { color:var(--error); font-size:14px; overflow-wrap:anywhere }
.zform .zf-flash { color:var(--error); font-size:15px; background:var(--alert); border-radius:12px; padding:12px 16px; overflow-wrap:anywhere }
.zform .zf-label { display:flex; align-items:center; gap:10px; font-size:12px; font-weight:700; letter-spacing:.16em; text-transform:uppercase; color:var(--gold) }
@media(prefers-reduced-motion:reduce) { .zform *, .zform *::before { animation:none!important; transition:none!important } }
`);
