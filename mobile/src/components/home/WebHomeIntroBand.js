import React from "react";
import { Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ZEEVAN_PRODUCT_LINES } from "../../content/zeevanCatalogContent";
import { useTheme } from "../../context/ThemeContext";
import { resolveBundledModuleSrc } from "../../utils/image";
import { pantryImages } from "../../content/pantryImages";
import { StoreLink } from "../kankreg/StoreLink";

export default function WebHomeIntroBand({ navigation, title }) {
  const { isDark } = useTheme();
  if (Platform.OS !== "web") return null;

  return (
    <section className="zv-pantry" data-dark={isDark} aria-labelledby="zv-pantry-title">
      <div className="zv-pantry-head">
        <h2 id="zv-pantry-title">{title || "Shop by category"}</h2>
        <StoreLink href="/shop" onNavigate={() => navigation.navigate("Shop", {})}>
          Shop all <Ionicons name="arrow-forward" size={18} color="currentColor" />
        </StoreLink>
      </div>
      <div className="zv-pantry-lines">
        {ZEEVAN_PRODUCT_LINES.map(({ key, shopPill, description }) => (
          <StoreLink key={key} className="zv-pantry-line" data-line={key}
            href={`/shop?pill=${encodeURIComponent(shopPill)}`}
            onNavigate={() => navigation.navigate("Shop", { pill: shopPill })}
            aria-label={`Shop ${shopPill}`}>
            <span className="zv-pantry-photo">
              <img src={resolveBundledModuleSrc(pantryImages[key])} alt=""
                width="624" height="462" loading="lazy" decoding="async" />
            </span>
            <span className="zv-line-copy">{shopPill}<small>{description}</small></span>
            <span className="zv-line-arrow" aria-hidden="true">
              <svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8"
                strokeLinecap="round" strokeLinejoin="round" fill="none"><path d="M5 19 19 5M6 5h13v13" /></svg>
            </span>
          </StoreLink>
        ))}
      </div>
    </section>
  );
}
