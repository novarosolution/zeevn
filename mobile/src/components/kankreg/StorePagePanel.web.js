import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../context/ThemeContext";
import { injectWebCssOnce } from "../../utils/injectWebCssOnce";
import { resolveBundledModuleSrc } from "../../utils/image";
import { WEB_FONT_STACK_BODY, WEB_FONT_STACK_DISPLAY } from "../../theme/webTypography";
import { webHref } from "../../navigation/webPaths";
import { StoreLink } from "./StoreLink";

const photos = {
  cart: require("../../../assets/about-hero-atelier.jpg"),
  shop: require("../../../assets/pantry-masala.webp"),
  account: require("../../../assets/pantry-ghee.webp"),
};

injectWebCssOnce("zv-page-panels", `
.zv-page-panel {
  background: #faf6ed; color: #1d392b; width: 100%; max-width: 1160px; margin: clamp(8px,2vw,28px) auto;
  display: grid; grid-template-columns: 1.1fr 1fr; align-items: stretch; overflow:hidden;
  border-radius: 22px; box-shadow: inset 0 0 0 1px #83622d1f; font: 500 16px/1.5 ${WEB_FONT_STACK_BODY};
  text-align:left; isolation:isolate; flex:none;
}
.zv-page-panel[data-dark=true] {background:#1c2922;color:#f9f5e9}
.zv-page-copy {display:flex;flex-direction:column;align-items:flex-start;justify-content:center;min-width:0;padding:clamp(30px,4.5vw,72px)}
.zv-page-label {display:flex;align-items:center;gap:10px;color:#7d541c;letter-spacing:.13em;font-size:12px;text-transform:uppercase;font-weight:700}
.zv-page-panel[data-dark=true] .zv-page-label {color:#ecc78c}
.zv-page-copy :is(h1,h2) {margin:18px 0 10px;max-width:18ch;letter-spacing:-.03em;font:600 clamp(30px,3.5vw,50px)/1.08 ${WEB_FONT_STACK_DISPLAY};color:inherit;text-wrap:balance}
.zv-page-copy p {margin:0;max-width:43ch;opacity:.85;line-height:1.55}
.zv-page-actions {display:flex;flex-wrap:wrap;align-items:center;gap:8px 24px;margin-top:26px}
.zv-page-actions :is(a,button) {display:inline-flex;align-items:center;gap:10px;justify-content:center;min-height:46px;cursor:pointer;font:700 15px/1.3 ${WEB_FONT_STACK_BODY};text-decoration:none;color:inherit;border:0;background:none;padding:0}
.zv-page-actions :is(a,button):first-child {color:white;background:#214834;padding:0 23px;border-radius:30px}
.zv-page-actions :is(a,button):first-child:hover {background:#346448}
.zv-page-actions :is(a,button):not(:first-child):hover {text-decoration:underline;text-underline-offset:4px}
.zv-page-actions button:disabled {cursor:wait;opacity:.7}
.zv-page-panel[data-dark=true] .zv-page-actions :first-child:is(a,button) {background:#f0d6a2;color:#173d2c}
.zv-panel-photo {position:relative;min-height:320px}
.zv-panel-photo img {position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:58% 54%}
.zv-gate {box-sizing:border-box;display:flex;align-items:center;margin:auto;min-height:100%;padding:102px 5vw 44px;width:100%;background:inherit}
.zv-gate .zv-page-panel {max-width:1000px}
.zv-gate[data-admin=true] {padding-top:44px}
@media(max-width:760px) {
  .zv-gate {padding:76px 14px 24px;align-items:flex-start}
  .zv-page-panel {grid-template-columns:100%;border-radius:18px}
  .zv-panel-photo {grid-row:1;min-height:0;height:clamp(122px,39vw,232px)}
  .zv-page-copy {padding:26px clamp(20px,5vw,36px) 30px}
  .zv-page-copy :is(h1,h2) {margin:12px 0 8px;font-size:clamp(27px,7vw,34px)}
  .zv-page-actions {margin-top:20px;gap:8px 18px}
  .zv-page-actions :is(a,button) {font-size:14px}
}
`);

export default function StorePagePanel({ kind, icon, label, title, description, actions, navigation, heading = "h1" }) {
  const { isDark } = useTheme();
  const Heading = heading;
  return (
    <section className="zv-page-panel" data-dark={isDark}>
      <div className="zv-page-copy">
        <div className="zv-page-label"><Ionicons name={icon} size={19} color="currentColor" />{label}</div>
        <Heading>{title}</Heading>
        <p>{description}</p>
        <div className="zv-page-actions">
          {actions.map(({ name, text, params, onPress, disabled }, i) => {
            const copy = <>{text}{!i && <Ionicons name={onPress ? "refresh" : "arrow-forward"} size={17} color="currentColor" />}</>;
            return name ? (
              <StoreLink href={webHref(name, params)} key={name} onNavigate={() => navigation.navigate(name, params)}>
                {copy}
              </StoreLink>
            ) : <button key="refresh" type="button" onClick={onPress} disabled={disabled}>{copy}</button>;
          })}
        </div>
      </div>
      <div className="zv-panel-photo"><img src={resolveBundledModuleSrc(photos[kind])} alt="" decoding="async" /></div>
    </section>
  );
}
