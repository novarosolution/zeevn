import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import CatalogGridReveal from "../kankreg/CatalogGridReveal";
import { HomeCatalogGridCard } from "./HomeCatalogProductViews";
import { SHOP_SCREEN_UI } from "../../content/appContent";
import { ZEEVAN_PRODUCT_LINES, matchProductLine } from "../../content/zeevanCatalogContent";
import { getProductCardFlags } from "../../utils/productAvailability";
import { useTheme } from "../../context/ThemeContext";
import { useKankregLayout } from "../../theme/kankregBreakpoints";
import { KANKREG_PALETTE, ZEEVAN_GREEN } from "../../theme/kankregWeb";
import { FONT_HEADING } from "../../theme/typographyRoles";
import { fonts, spacing } from "../../theme/tokens";
import SectionReveal from "../motion/SectionReveal";
import { webHomeGutter } from "../../theme/webPremium";

const homeGridStyles = StyleSheet.create({
  productGridWrap: {},
  productGridCell: {},
  productListRow: {},
});

const RAIL_GAP = 12;

function LineTabs({ active, onChange, counts }) {
  const { pageGutterClamp } = useKankregLayout();
  const tabs = [
    { key: "all", label: "All", icon: "grid-outline" },
    ...ZEEVAN_PRODUCT_LINES.map((l) => ({ key: l.key, label: l.shopPill || l.label, icon: l.icon })),
  ].filter((t) => t.key === "all" || (counts[t.key] || 0) > 0);

  if (tabs.length <= 2) return null;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={[styles.tabs, { paddingHorizontal: pageGutterClamp }]}
    >
      {tabs.map((t) => {
        const on = t.key === active;
        return (
          <Pressable
            key={t.key}
            onPress={() => onChange(t.key)}
            style={({ pressed }) => [styles.tab, pressed && { opacity: 0.8 }]}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={t.label}
          >
            <Ionicons
              name={t.icon || "leaf-outline"}
              size={20}
              color={on ? ZEEVAN_GREEN.deep : KANKREG_PALETTE.inkFaint}
            />
            <Text style={[styles.tabLabel, on && styles.tabLabelOn]} numberOfLines={1}>
              {t.label}
            </Text>
            <View style={[styles.tabRule, on && styles.tabRuleOn]} />
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

/** Show a small featured range together. Longer ranges can be swiped. */
export default function WebPhoneProductRail({
  title,
  kicker,
  products = [],
  navigation,
  getItemQuantity,
  onAdd,
  onRemove,
  onViewAll,
  viewAllLabel = "View all",
  cardWidth,
  limit = 10,
  lineTabs = false,
  centerTitle = false,
}) {
  const { width } = useKankregLayout();
  const pageGutterClamp = webHomeGutter(width);
  const { isDark, colors } = useTheme();
  const [tab, setTab] = useState("all");

  /** Two full cards + a peek of the third, like the reference grid. */
  const resolvedCardWidth = useMemo(() => {
    if (cardWidth) return cardWidth;
    const usable = Math.max(280, Math.min(width, 520) - pageGutterClamp * 2);
    return Math.round((usable - RAIL_GAP) / 2.18);
  }, [cardWidth, width, pageGutterClamp]);

  const counts = useMemo(() => {
    if (!lineTabs) return {};
    const out = {};
    ZEEVAN_PRODUCT_LINES.forEach((l) => {
      out[l.key] = products.filter((p) => matchProductLine(p, l.key)).length;
    });
    return out;
  }, [lineTabs, products]);

  const list = useMemo(() => {
    const base = lineTabs && tab !== "all" ? products.filter((p) => matchProductLine(p, tab)) : products;
    return base.slice(0, limit);
  }, [products, lineTabs, tab, limit]);

  if (!products.length) return null;

  const grid = !cardWidth && list.length <= 4;
  const cards = list.map((item, idx) => {
    const flags = getProductCardFlags(item, SHOP_SCREEN_UI.card.comingSoonNoteFallback);
    return (
      <HomeCatalogGridCard
        key={item.id}
        idx={idx}
        item={item}
        variant="editorial"
        compact
        navigation={navigation}
        quantity={getItemQuantity(item.id)}
        styles={homeGridStyles}
        isOutOfStock={flags.isOutOfStock}
        isAvailableAtCounter={flags.isAvailableAtCounter}
        isComingSoon={flags.isComingSoon}
        comingSoonNote={flags.comingSoonNote}
        onAddToCart={() => onAdd(item)}
        onRemoveFromCart={() => onRemove(item.id)}
      />
    );
  });

  return (
    <SectionReveal preset="fade-up" style={styles.reveal}>
      <View style={styles.wrap}>
        <View
          style={[
            styles.head,
            centerTitle && styles.headCenter,
            { paddingHorizontal: pageGutterClamp },
          ]}
        >
          <View style={[styles.headCopy, centerTitle && styles.headCopyCenter]}>
            <Text accessibilityRole="header" aria-level={2} style={[styles.title, centerTitle && styles.titleCenter, isDark && { color: colors.textPrimary }]}>{title}</Text>
            {kicker ? (
              <Text style={[styles.kicker, centerTitle && styles.kickerCenter, isDark && { color: colors.textSecondary }]}>{kicker}</Text>
            ) : null}
          </View>
          {typeof onViewAll === "function" && !centerTitle ? (
            <Pressable
              onPress={onViewAll}
              style={({ pressed }) => [styles.viewAll, pressed && { opacity: 0.85, transform: [{ scale: 0.97 }] }]}
              accessibilityRole="button"
              accessibilityLabel={viewAllLabel}
            >
              <Text style={styles.viewAllText}>{viewAllLabel}</Text>
            </Pressable>
          ) : null}
        </View>

        {lineTabs ? <LineTabs active={tab} onChange={setTab} counts={counts} /> : null}

        {!cards.length ? (
          <Text style={[styles.empty, { paddingHorizontal: pageGutterClamp }]}>
            No products in this category yet.
          </Text>
        ) : grid ? (
          <View nativeID="home-catalog" style={{ paddingHorizontal: pageGutterClamp }}>
            <CatalogGridReveal variant="storefront">{cards}</CatalogGridReveal>
          </View>
        ) : (
          <ScrollView
            key={lineTabs ? tab : "rail"}
            horizontal
            tabIndex={0}
            accessibilityLabel={title}
            showsHorizontalScrollIndicator={false}
            decelerationRate="fast"
            snapToInterval={resolvedCardWidth + RAIL_GAP}
            snapToAlignment="start"
            contentContainerStyle={[styles.rail, { paddingHorizontal: pageGutterClamp }]}
          >
            {cards.map((card) => (
              <View key={card.key} style={[styles.card, { width: resolvedCardWidth }]}>{card}</View>
            ))}
          </ScrollView>
        )}

        {typeof onViewAll === "function" && centerTitle ? (
          <Pressable
            onPress={onViewAll}
            style={({ pressed }) => [
              styles.viewAll,
              styles.viewAllCenter,
              pressed && { opacity: 0.85, transform: [{ scale: 0.97 }] },
            ]}
            accessibilityRole="button"
            accessibilityLabel={viewAllLabel}
          >
            <Text style={styles.viewAllText}>{viewAllLabel}</Text>
          </Pressable>
        ) : null}
      </View>
    </SectionReveal>
  );
}

const styles = StyleSheet.create({
  reveal: { width: "100%" },
  wrap: {
    width: "100%",
    gap: 14,
    paddingVertical: spacing.xs,
  },
  head: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 12,
  },
  headCenter: {
    justifyContent: "center",
  },
  headCopy: {
    flex: 1,
    gap: 3,
  },
  headCopyCenter: {
    alignItems: "center",
  },
  title: {
    fontFamily: FONT_HEADING,
    fontWeight: "600",
    fontSize: 26,
    lineHeight: 32,
    color: ZEEVAN_GREEN.deep,
    letterSpacing: -0.95,
  },
  titleCenter: {
    textAlign: "center",
    fontSize: 24,
    lineHeight: 30,
    color: ZEEVAN_GREEN.deep,
  },
  kicker: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: KANKREG_PALETTE.inkSoft,
  },
  kickerCenter: {
    textAlign: "center",
  },
  viewAll: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: ZEEVAN_GREEN.deep,
    marginBottom: 1,
  },
  viewAllCenter: {
    alignSelf: "center",
    paddingHorizontal: 18,
    paddingVertical: 10,
    marginTop: 4,
  },
  viewAllText: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: "#FFFFFF",
    letterSpacing: 0.2,
  },
  tabs: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 4,
    paddingBottom: 2,
  },
  tab: {
    alignItems: "center",
    gap: 5,
    paddingTop: 2,
    paddingHorizontal: 12,
    minWidth: 58,
  },
  tabLabel: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 15,
    color: KANKREG_PALETTE.inkFaint,
  },
  tabLabelOn: {
    fontFamily: fonts.semibold,
    color: ZEEVAN_GREEN.deep,
  },
  tabRule: {
    marginTop: 2,
    height: 2,
    width: "100%",
    borderRadius: 1,
    backgroundColor: "transparent",
  },
  tabRuleOn: {
    backgroundColor: ZEEVAN_GREEN.base,
  },
  rail: {
    gap: RAIL_GAP,
    paddingTop: 4,
    paddingBottom: 2,
    alignItems: "stretch",
  },
  card: {
    flexShrink: 0,
    flexGrow: 1,
  },
  empty: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: KANKREG_PALETTE.inkSoft,
    paddingVertical: spacing.md,
  },
});
