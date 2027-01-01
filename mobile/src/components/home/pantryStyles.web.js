import { injectWebCssOnce } from "../../utils/injectWebCssOnce";
import { WEB_FONT_STACK_BODY, WEB_FONT_STACK_DISPLAY } from "../../theme/webTypography";

injectWebCssOnce("zeevan-pantry", `
.zv-hero, .zv-pantry {
  --gutter: clamp(24px, 5.6vw, 80px);
  --forest: #153c29;
  --cream: #fff5e1;
  --ease: cubic-bezier(.22,.75,.23,1);
  box-sizing: border-box;
  flex: none;
  width: 100%;
  font: 500 16px/1.45 ${WEB_FONT_STACK_BODY};
  color: var(--forest);
  letter-spacing: normal;
}
.zv-hero *, .zv-pantry * { box-sizing: border-box; }
.zv-hero a, .zv-pantry a { text-decoration: none; color: inherit; }
.zv-hero a:focus-visible, .zv-pantry a:focus-visible {
  outline: 3px solid #946016; outline-offset: 4px;
}
.zv-stage {
  position: relative;
  isolation: isolate;
  background: var(--cream);
  overflow: hidden;
  touch-action: pan-y pinch-zoom;
}
.zv-stage-art {
  position: absolute; inset: 0;
  max-width: 1960px; margin: auto;
  z-index: -1; overflow: hidden;
  user-select: none; pointer-events: none;
}
.zv-stage-photo {
  display: block; position: absolute; inset: 0;
  width: 100%; height: 100%;
  object-fit: cover; object-position: 59% center;
  transform-origin: 71% 52%;
}
.zv-stage-photo[data-loading=true] { visibility: hidden; }
.zv-stage-art::after {
  content: ""; position: absolute; inset: 0;
  background: linear-gradient(90deg, #fff6e54f, #fff6e5b0 29%, transparent 50%);
}
.zv-stage[data-custom=true] .zv-stage-art::after {
  background: linear-gradient(90deg, #fff6e6 5%, #fff6e6f0 35%, transparent 75%);
}
.zv-stage-inner, .zv-assurances ul, .zv-pantry {
  position: relative;
  max-width: 1360px;
  margin: 0 auto;
  padding-inline: var(--gutter);
}
.zv-stage-inner {
  display: flex; flex-direction: column; justify-content: center; align-items: flex-start;
  min-height: clamp(438px, 38.8vw, 760px);
  padding-block: clamp(36px, 3.4vw, 62px);
}
.zv-stage-copy { width: 44%; max-width: 520px; }
.zv-stage-kicker {
  display: flex; align-items: center; gap: 11px;
  color: #79501b;
  font-size: clamp(11.5px, .94vw, 14px);
  text-transform: uppercase; font-weight: 700; letter-spacing: .19em;
}
.zv-stage-kicker::after {
  content: ""; height: 1px; width: 52px;
  background: linear-gradient(90deg, #ae803d, #ae803d33);
}
.zv-sprig { width: 30px; color: #95702e; }
.zv-stage-kicker .zv-sprig:last-child { display: none; transform: scaleX(-1); }
.zv-stage h1 {
  margin: clamp(14px, 1.2vw, 21px) 0 clamp(23px, 2.3vw, 36px);
  font: 600 clamp(57px, 6.65vw, 106px)/1.01 ${WEB_FONT_STACK_DISPLAY};
  letter-spacing: -.052em;
  text-wrap: balance;
  overflow-wrap: anywhere;
}
.zv-stage h1 em {
  position: relative; display: block; width: fit-content;
  color: #986016; font-weight: inherit;
}
.zv-brush {
  position: absolute; pointer-events: none; width: 99%; height: .18em;
  bottom: -.14em; left: 2%; fill: #c68728;
}
.zv-stage[data-custom=true] h1 { font-size: clamp(42px, 4.8vw, 78px); }
.zv-stage p {
  max-width: 21em; margin: 0;
  font-size: clamp(16px, 1.37vw, 20px);
  line-height: 1.48; font-weight: 400; color: #43412e;
  text-wrap: balance; overflow-wrap: anywhere;
}
.zv-stage-links {
  display: flex; flex-wrap: wrap; align-items: center;
  gap: clamp(26px, 2.5vw, 38px); margin-top: clamp(22px, 2vw, 32px);
}
.zv-stage-links a {
  display: inline-flex; align-items: center; justify-content: center; gap: 18px;
  font-size: 16px; font-weight: 700; min-height: 52px;
}
.zv-stage-links .zv-shop-cta {
  position: relative; overflow: hidden;
  background: var(--forest); color: #fffdf5;
  min-width: 184px; padding: 0 24px; border-radius: 32px;
  box-shadow: 0 8px 20px -8px #163d2961;
  transition: background .25s, transform .25s;
}
.zv-stage-links .zv-shop-cta:hover { background: #275336; }
.zv-stage-links .zv-shop-cta:active { transform: scale(.97); }
.zv-assurances { background: #173c2b; color: #fffaf0; }
.zv-assurances ul {
  list-style: none; display: grid; grid-template-columns: repeat(4,1fr); padding-block: 18px;
}
.zv-assurances li {
  position: relative; display: flex; gap: 14px; justify-content: center; align-items: center;
  text-align: center; font-weight: 600; font-size: clamp(15px, 1.2vw, 18px);
}
.zv-assurances li + li::before {
  content: ""; position: absolute; top: 4%; bottom: 4%; left: 0; width: 1px;
  background: linear-gradient(transparent, #f0d397a6, transparent);
}
.zv-assurances svg { width: 34px; color: #f1cd84; }
.zv-pantry { padding-block: clamp(30px, 2.9vw, 48px) clamp(38px, 4vw, 64px); }
.zv-pantry[data-dark="true"] { color: #fff8e7; }
.zv-pantry-head {
  display: flex; justify-content: space-between; align-items: center;
  gap: 12px; margin-bottom: 22px;
}
.zv-pantry-head h2 {
  overflow-wrap: anywhere; margin: 0; font: 600 clamp(28px, 3vw, 42px)/1.16 ${WEB_FONT_STACK_DISPLAY};
  letter-spacing: -.04em;
}
.zv-pantry-head a {
  display: inline-flex; align-items: center; gap: 9px;
  font-weight: 700; font-size: 16px; min-height: 44px; white-space: nowrap;
}
.zv-pantry-head a:hover { text-decoration: underline; text-underline-offset: 5px; }
.zv-pantry-lines { display: grid; grid-template-columns: repeat(4,minmax(0, 1fr)); gap: clamp(14px, 1.6vw, 24px); }
.zv-pantry a.zv-pantry-line {
  position: relative; isolation: isolate; overflow: hidden; border-radius: 18px;
  display: flex; align-items: flex-end; justify-content: space-between;
  padding: clamp(16px, 1.6vw, 25px); aspect-ratio: 1.32;
  font: 600 clamp(24px, 2.2vw, 34px)/1.18 ${WEB_FONT_STACK_DISPLAY};
  letter-spacing: -.03em; color: #fffdf5; background: #51371e;
}
.zv-pantry-photo, .zv-pantry-photo::after {
  position: absolute; inset: 0; overflow: hidden; z-index: -1;
}
.zv-pantry-photo img {
  display: block; width: 100%; height: 100%; object-fit: cover;
  transition: transform .72s var(--ease);
}
.zv-pantry-photo::after {
  content: ""; z-index: 0;
  background: linear-gradient(0deg, #170d04d9, #21150770 30%, transparent 68%);
}
.zv-line-copy small {
  display: block; margin-top: 4px; color: #fff3db; letter-spacing: 0;
  font: 500 clamp(14px, 1.12vw, 17px)/1.35 ${WEB_FONT_STACK_BODY};
}
.zv-line-arrow {
  align-self: flex-end; display: grid; place-items: center;
  width: 1.1em; height: 1.1em; transition: transform .35s var(--ease);
}
@media (min-width: 1961px) {
  .zv-stage-art { mask-image: linear-gradient(90deg, transparent, black 15%, black 93%, transparent); }
}
@media (max-width: 1079px) {
  .zv-stage-art::after { background: linear-gradient(90deg, #fff6e590 31%, transparent 57%); }
  .zv-stage-copy { width: 46%; }
  .zv-stage-links { gap: 22px; }
  .zv-assurances li { gap: 10px; font-size: 14px; }
  .zv-assurances svg { width: 30px; }
  .zv-pantry a.zv-pantry-line { aspect-ratio: 1.05; }
}
@media (max-width: 899px) {
  .zv-hero, .zv-pantry { --gutter: 4vw; }
  .zv-stage-inner { min-height: 378px; padding-block: 30px; }
  .zv-stage-photo { object-position: 53% center; }
  .zv-stage-art::after, .zv-stage[data-custom=true] .zv-stage-art::after {
    background: linear-gradient(90deg, #fff5e1 5%, #fff5e1e6 37%, transparent 63%);
  }
  .zv-stage h1 { font-size: clamp(47px, 6.65vw, 57px); }
  .zv-stage p { font-size: 15px; }
  .zv-stage-links a { min-height: 46px; font-size: 15px; gap: 12px; }
  .zv-stage-links .zv-shop-cta { padding-inline: 18px; min-width: 154px; }
  .zv-assurances ul { padding: 16px 10px; }
  .zv-assurances li { font-size: 13px; gap: 7px; }
  .zv-line-arrow, .zv-line-copy small { display: none; }
  .zv-pantry a.zv-pantry-line { border-radius: 14px; font-size: 23px; padding: 14px; }
}
@media (max-width: 679px) {
  .zv-hero, .zv-pantry { --gutter: max(16px, 4.6vw); }
  .zv-stage {
    display: flex; flex-direction: column-reverse;
    background: radial-gradient(ellipse at 50% 18%, #fffbef, #fff5e1 48%, #f5e4c0);
  }
  .zv-stage-inner { width: 100%; min-height: 0; padding-block: clamp(24px,6.8vw,36px) 0; align-items: center; }
  .zv-stage-copy { width: 100%; text-align: center; }
  .zv-stage-kicker { justify-content: center; font-size: 10.5px; letter-spacing: .17em; gap: 9px; }
  .zv-sprig { width: 24px; }
  .zv-stage-kicker .zv-sprig:last-child { display: block; }
  .zv-stage-kicker::after { display: none; }
  .zv-stage h1, .zv-stage[data-custom=true] h1 {
    font-size: clamp(27px, 10.4vw, 56px); margin: 10px 0 17px; line-height: 1.1;
  }
  .zv-stage h1 em { display: inline-block; }
  .zv-stage p { font-size: clamp(14px, 3.95vw, 17px); max-width: 21em; margin: auto; line-height: 1.4; }
  .zv-stage-links { justify-content: center; gap: clamp(12px, 5vw, 25px); margin-top: 18px; }
  .zv-stage-links a { font-size: 14.5px; min-height: 45px; gap: 11px; }
  .zv-stage-links .zv-shop-cta { padding: 0 19px; min-width: 150px; }
  .zv-stage-art {
    position: relative; inset: auto; width: 100%; height: 64vw; margin-top: 18px;
    mask-image: linear-gradient(180deg, transparent, black 5.5%);
  }
  .zv-stage-art::after, .zv-stage[data-custom=true] .zv-stage-art::after {
    background: radial-gradient(ellipse 46% 17% at 50% 0, transparent 28%, #fff6e344 80%, transparent);
  }
  .zv-stage-photo { object-position: 50% top; transform-origin: 50% 45%; }
  .zv-assurances ul { padding: 14px 4px; }
  .zv-assurances li { flex-direction: column; font-size: clamp(10.5px, 2.86vw, 14px); gap: 5px; padding: 0 2px; }
  .zv-assurances svg { width: 27px; }
  .zv-pantry { padding-block: 22px 14px; }
  .zv-pantry-head { margin-bottom: 12px; }
  .zv-pantry-head h2 { font-size: clamp(22px, 6.5vw, 31px); }
  .zv-pantry-head a { font-size: 14px; gap: 5px; }
  .zv-pantry-lines { gap: 3vw; }
  .zv-pantry a.zv-pantry-line {
    aspect-ratio: auto; padding: 0; border-radius: 0; flex-direction: column; align-items: center;
    gap: 10px; overflow: visible; background: transparent; color: inherit;
    font-size: clamp(15px, 4.2vw, 21px); letter-spacing: -.02em;
  }
  .zv-pantry-photo {
    position: relative; display: block; width: 100%; aspect-ratio: 1; border-radius: 50%;
    box-shadow: 0 5px 12px -6px #613a133d;
  }
  .zv-pantry-photo::after {
    background: none; border: 1px solid #fff6ddad; inset: 4px; border-radius: inherit;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .zv-stage-photo[data-loading=false] { animation: zv-settle 4.5s var(--ease); }
  .zv-stage-photo[data-transition=true] {
    animation: zv-photo-in .75s ease-out, zv-settle 4.5s var(--ease);
  }
  .zv-stage-kicker, .zv-stage h1, .zv-stage p, .zv-shop-cta > span:first-child, .zv-stage-links {
    animation: zv-lift .64s var(--ease) backwards;
  }
  .zv-stage h1 { animation-delay: 65ms; }
  .zv-stage p { animation-delay: 130ms; }
  .zv-stage-links { animation-delay: 195ms; }
  .zv-brush { animation: zv-stroke .72s var(--ease) .32s backwards; }
  .zv-shop-cta > :last-child, .zv-pantry-head a > :last-child { transition: transform .35s var(--ease); }
  .zv-shop-cta:hover > :last-child, .zv-pantry-head a:hover > :last-child { transform: translateX(4px); }
  .zv-pantry-line:is(:hover,:focus-visible) .zv-line-arrow { transform: translate(3px,-3px); }
  .zv-pantry-line:is(:hover,:focus-visible) img { transform: scale(1.07); }
  .zv-pantry-line:active { transform: scale(.985); }
  @keyframes zv-photo-in { from { opacity: 0; } to { opacity: 1; } }
  @keyframes zv-settle { from { transform: scale(1.035); } to { transform: scale(1); } }
  @keyframes zv-stroke { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }
  @keyframes zv-lift { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
  @supports (animation-timeline: view()) {
    .zv-pantry-photo img, .zv-promise, .zv-source-inner {
      animation: zv-section-in linear both;
      animation-timeline: view();
      animation-range: entry 0% entry 28%;
    }
    @keyframes zv-section-in { from { opacity: .45; translate: 0 17px; } to { opacity: 1; translate: 0 0; } }
  }
}
@media (prefers-reduced-motion: reduce) {
  .zv-hero *, .zv-pantry * { transition: none; }
  .zv-stage-links .zv-shop-cta:active { transform: none; }
}
`);
