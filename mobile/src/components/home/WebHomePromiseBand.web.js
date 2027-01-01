import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { HOME_PROMISE_SECTION } from "../../content/homePromiseContent";
import { WEB_FONT_STACK_BODY, WEB_FONT_STACK_DISPLAY } from "../../theme/webTypography";
import { resolveBundledModuleSrc } from "../../utils/image";
import { injectWebCssOnce } from "../../utils/injectWebCssOnce";
import { StoreLink } from "../kankreg/StoreLink";
import { Sprig } from "./PantryMarks.web";

export default function WebHomePromiseBand() {
  const navigation = useNavigation();
  const copy = HOME_PROMISE_SECTION;
  return (
    <section className="zv-promise" aria-labelledby="zv-promise-title">
      <img src={resolveBundledModuleSrc(copy.image)} loading="lazy" decoding="async" alt="" />
      <div>
        <span><Sprig />{copy.eyebrow}</span>
        <h2 id="zv-promise-title">{copy.title}</h2>
        <p>{copy.body}</p>
        <StoreLink href="/shop" onNavigate={() => navigation.navigate("Shop")}>
          {copy.cta}<Ionicons name="arrow-forward" size={18} color="currentColor" />
        </StoreLink>
      </div>
    </section>
  );
}

injectWebCssOnce("zeevan-promise", `
.zv-promise {
  display: grid; grid-template-columns: 1fr 1fr;
  background: #183b2a; color: #fff9eb;
  border-radius: 22px; overflow: hidden;
  font: 400 17px/1.55 ${WEB_FONT_STACK_BODY};
}
.zv-promise > img { width: 100%; height: 100%; min-height: 0; object-fit: cover; }
.zv-promise > div { padding: clamp(32px, 4.5vw, 72px); align-self: center; }
.zv-promise > div > span {
  display: flex; align-items: center; gap: 10px; color: #f1cd84;
  text-transform: uppercase; font-size: 12px; letter-spacing: .17em; font-weight: 700;
}
.zv-promise .zv-sprig { width: 28px; color: inherit; }
.zv-promise h2 {
  font: 600 clamp(32px, 3.5vw, 52px)/1.06 ${WEB_FONT_STACK_DISPLAY};
  letter-spacing: -.035em; text-wrap: balance; margin: 19px 0;
}
.zv-promise p { max-width: 410px; margin: 0; color: #fff9ebdf; }
.zv-promise a {
  margin-top: 24px; display: inline-flex; align-items: center; min-height: 46px;
  text-decoration: none; gap: 14px; background: #fff4de; color: #143927;
  padding-inline: 24px; font-size: 15px; font-weight: 700; border-radius: 32px;
}
.zv-promise a:hover { background: #f4d997; }
.zv-promise a:focus-visible { outline: 3px solid #f4d997; outline-offset: 4px; }
@media (max-width: 759px) {
  .zv-promise { grid-template-columns: 1fr; border-radius: 17px; font-size: 15px; }
  .zv-promise > img { height: clamp(160px, 50vw, 260px); }
  .zv-promise > div { padding: 26px 24px 30px; }
  .zv-promise h2 { margin: 14px 0; font-size: clamp(27px, 7vw, 36px); }
  .zv-promise a { margin-top: 19px; }
}
`);
