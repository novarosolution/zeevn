import React from "react";
import { StyleSheet, View } from "react-native";
import { injectWebCssOnce } from "../../utils/injectWebCssOnce";
import KankregResponsiveGrid from "./KankregResponsiveGrid";
import SectionReveal from "../motion/SectionReveal";

/**
 * Web catalog grid with staggered reveal.
 * `featuredFirst` — first item full-width, rest in responsive grid.
 */
export default function CatalogGridReveal({
  children,
  variant = "catalog",
  style,
  gridStyle,
  featuredFirst = false,
  immediateFirst = 4,
}) {
  const childArray = React.Children.toArray(children).filter(Boolean);

  const wrap = (child, i) => (
    <SectionReveal
      key={child.key ?? `reveal-${i}`}
      index={i}
      preset={i === 0 && featuredFirst ? "fade-in" : "fade-up"}
      immediate={i < immediateFirst}
      style={styles.cell}
    >
      {child}
    </SectionReveal>
  );

  if (variant === "storefront") {
    return <div className="zv-products" data-count={childArray.length}>{childArray.map(wrap)}</div>;
  }

  if (!featuredFirst || childArray.length < 1) {
    return (
      <KankregResponsiveGrid variant={variant} style={[style, gridStyle]}>
        {childArray.map((child, i) => wrap(child, i))}
      </KankregResponsiveGrid>
    );
  }

  const [first, ...rest] = childArray;

  return (
    <View style={[styles.atelier, style, gridStyle]}>
      <View style={styles.featured}>{wrap(first, 0)}</View>
      {rest.length ? (
        <KankregResponsiveGrid variant={variant}>
          {rest.map((child, i) => wrap(child, i + 1))}
        </KankregResponsiveGrid>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  atelier: {
    width: "100%",
    gap: 22,
  },
  featured: {
    width: "100%",
    minWidth: 0,
  },
  cell: {
    width: "100%",
    minWidth: 0,
    maxWidth: "100%",
    height: "100%",
  },
});

injectWebCssOnce("zeevan-store-grid", `

.zv-products { width: 100%; display: grid; grid-template-columns: repeat(4,minmax(0,1fr)); gap: clamp(16px,1.65vw,24px); }
@media (min-width: 960px) {
  .zv-products[data-count="3"] { grid-template-columns: repeat(3,minmax(0,1fr)); max-width: 1000px; margin-inline: auto; }
}
@media (max-width: 959px) {
  .zv-products { grid-template-columns: repeat(2,minmax(0,1fr)); gap: 14px; }
}
@media (max-width: 540px) {
  .zv-products { gap: 12px 10px; }
}
@media (max-width: 319px) {
  .zv-products { grid-template-columns: minmax(0,1fr); }
}
`);
