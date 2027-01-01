import React, { useState } from "react";
import { NATIVE_INGREDIENTS_SECTION } from "../../content/nativeIngredientsContent";
import { WEB_HOME_PREMIUM } from "../../content/webHomeContent";
import { useTheme } from "../../context/ThemeContext";
import { WEB_FONT_STACK_BODY, WEB_FONT_STACK_DISPLAY } from "../../theme/webTypography";
import { resolveBundledModuleSrc } from "../../utils/image";
import { injectWebCssOnce } from "../../utils/injectWebCssOnce";

export default function WebNativeIngredientsSection() {
  const { isDark } = useTheme();
  const [active, setActive] = useState(0);
  const { cards, title } = NATIVE_INGREDIENTS_SECTION;

  return (
    <section className="zv-source" data-dark={isDark} aria-labelledby="zv-source-title">
      <div className="zv-source-inner">
        <div>
          <div className="zv-source-label">{WEB_HOME_PREMIUM.ingredients.eyebrow}</div>
          <h2 id="zv-source-title">{title}</h2>
          {cards.map(({ key, title, body, tip }, index) => (
            <div className="zv-source-row" key={key}>
              <h3>
                <button type="button" aria-controls={`source-${key}`} aria-expanded={index === active}
                  onClick={() => setActive(index === active ? null : index)}>
                  <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                  {title}
                  <span className="zv-expand" aria-hidden="true" />
                </button>
              </h3>
              <div hidden={index !== active} id={`source-${key}`}>
                <p>{body}</p>
                <p className="zv-source-tip"><strong>Kitchen tip</strong> {tip}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="zv-source-art">
          <img src={resolveBundledModuleSrc(cards[active ?? 0].image)} alt="" decoding="async" loading="lazy" />
        </div>
      </div>
    </section>
  );
}

injectWebCssOnce("zeevan-source", `
.zv-source {
  --rule: #fff9eb40;
  --warm: #f5d490;
  background: #183c2b;
  color: #fff9eb;
  margin-top: clamp(32px, 4vw, 64px);
  font: 400 16px/1.5 ${WEB_FONT_STACK_BODY};
}
.zv-source[data-dark=true] { background: #102619; }
.zv-source-inner {
  box-sizing: border-box; width: 100%; max-width: 1360px; margin: auto;
  padding: clamp(40px, 5vw, 80px) clamp(24px, 5.6vw, 80px);
  display: grid; grid-template-columns: 1fr 1.05fr; gap: 8%;
}
.zv-source-label {
  font-weight: 700; font-size: 12px; text-transform: uppercase; letter-spacing: .18em;
  color: var(--warm); display: flex; align-items: center; gap: 12px;
}
.zv-source-label::before { content: ""; width: 34px; height: 1px; background: currentColor; }
.zv-source h2 {
  font: 600 clamp(32px, 3.15vw, 46px)/1.08 ${WEB_FONT_STACK_DISPLAY};
  letter-spacing: -.035em; text-wrap: balance; margin: 14px 0 28px;
}
.zv-source-row { border-top: 1px solid var(--rule); }
.zv-source-row:last-child { border-bottom: 1px solid var(--rule); }
.zv-source-row h3 { margin: 0; }
.zv-source-row button {
  width: 100%; display: flex; gap: 16px; padding: 18px 0; align-items: center;
  font: 600 clamp(18px, 1.6vw, 24px)/1.3 ${WEB_FONT_STACK_DISPLAY}; letter-spacing: -.02em;
  color: inherit; background: none; border: 0; text-align: left; cursor: pointer;
}
.zv-source-row button:focus-visible { outline: 2px solid var(--warm); outline-offset: 2px; }
.zv-source-row button:hover, .zv-source-row span { color: var(--warm); }
.zv-source-row span:first-child { font: 600 15px ${WEB_FONT_STACK_BODY}; width: 20px; flex: none; }
.zv-expand { display: grid; place-items: center; margin-left: auto; width: 16px; height: 16px; }
.zv-expand::before, .zv-expand::after {
  content: ""; grid-area: 1/1; width: 16px; height: 1.5px; background: currentColor;
}
.zv-expand::after { transform: rotate(90deg); transition: transform .2s; }
.zv-source-row [aria-expanded=true] .zv-expand::after { transform: rotate(0); }
.zv-source p { margin: -5px 26px 20px 36px; opacity: .85; text-wrap: pretty; }
.zv-source .zv-source-tip { border-left:2px solid var(--warm); padding-left:14px; opacity:1; }
.zv-source-tip strong { display:block; color:var(--warm); margin-bottom:4px; }
.zv-source-art { position: relative; overflow: hidden; border-radius: 20px; background: var(--rule); }
.zv-source-art img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
@media (max-width: 899px) {
  .zv-source-inner { padding-inline: 4vw; }
}
@media (max-width: 759px) {
  .zv-source { margin-top:8px; }
  .zv-source-inner { grid-template-columns: 1fr; gap: 24px; padding-block: 32px; }
  .zv-source-art { grid-row: 1; height: clamp(180px, 57vw, 300px); border-radius: 16px; }
  .zv-source h2 { font-size: 29px; margin: 10px 0 22px; }
  .zv-source-row button { padding: 16px 0; scroll-margin-top:80px; }
  .zv-source p { font-size: 15px; }
}
@media (max-width: 679px) {
  .zv-source-inner { padding-inline: max(16px, 4.6vw); }
}
`);
