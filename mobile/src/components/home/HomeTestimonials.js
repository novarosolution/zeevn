import React from "react";
import {
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useKankregLayout } from "../../theme/kankregBreakpoints";
import { Ionicons } from "@expo/vector-icons";
import { fonts, icon, layout, spacing, typography } from "../../theme/tokens";
import { ALCHEMY } from "../../theme/customerAlchemy";
import { FONT_HEADING, FONT_HEADING_SEMI, FONT_BODY_SEMIBOLD } from "../../theme/typographyRoles";
import { HOME_TESTIMONIALS } from "../../content/appContent";
import { platformShadow } from "../../theme/shadowPlatform";
import useReducedMotion from "../../hooks/useReducedMotion";
import useGsapReveal from "../../hooks/useGsapReveal";
import { WP } from "../../theme/webPremium";
import { WebEyebrow, WebSectionTitle } from "./webPremiumParts";

const testimonialCardShadow = platformShadow({
  ios: {
    shadowColor: "#3D2A12",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.07,
    shadowRadius: 16,
  },
  android: { elevation: 2 },
  web: {
    boxShadow: "0 12px 28px rgba(22, 69, 51, 0.07), inset 0 1px 0 rgba(255,255,255,0.92)",
  },
});

function StarRow({ rating = 5, color }) {
  const stars = Array.from({ length: 5 });
  return (
    <View style={styles.starRow} accessible accessibilityLabel={`${rating} out of 5 stars`}>
      {stars.map((_, idx) => (
        <Ionicons
          key={idx}
          name={idx < rating ? "star" : "star-outline"}
          size={icon.xs - 1}
          color={color}
        />
      ))}
    </View>
  );
}

function Avatar({ name, isDark, avatar }) {
  if (avatar) {
    return <Image source={avatar} style={styles.avatarImage} resizeMode="cover" />;
  }
  const initial = String(name || "?").trim().slice(0, 1).toUpperCase();
  return (
    <View
      style={[
        styles.avatar,
        {
          backgroundColor: isDark ? "rgba(31, 92, 71, 0.14)" : ALCHEMY.goldSoft,
          borderColor: isDark ? "rgba(52, 211, 153, 0.4)" : "rgba(22, 69, 51, 0.16)",
        },
      ]}
    >
      <Text style={[styles.avatarInitial, { color: isDark ? ALCHEMY.goldBright : ALCHEMY.brown }]}>
        {initial}
      </Text>
    </View>
  );
}

export default function HomeTestimonials({ c, isDark, items, demo }) {
  const reduced = useReducedMotion();
  const { isMd, isLg, width } = useKankregLayout();
  const isMultiColumn = isMd || isLg;
  const { ref: revealRef } = useGsapReveal({ preset: "fade-up", start: "top 88%", reducedMotion: reduced });

  const card = (item) => (
    <View
      key={item.key}
      className={Platform.OS === "web" ? "zv-tile" : undefined}
      style={[
        styles.card,
        isMultiColumn ? styles.cardGridCell : styles.cardCompact,
        isMultiColumn && width < 1210 && items.length === 4 && styles.cardHalf,
        isDark && styles.cardDark,
      ]}
    >
      <Text
        style={[styles.quoteMark, { color: isDark ? WP.gold.bright : WP.gold.base }]}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        &ldquo;
      </Text>
      <Text style={[styles.cardQuote, !isMultiColumn && styles.cardQuoteCompact, { color: isDark ? WP.cream : WP.ink }]} numberOfLines={7}>
        {item.quote}
      </Text>
      <StarRow rating={item.rating} color={isDark ? WP.gold.bright : "#A4671F"} />
      <View style={[styles.cardFoot, !isMultiColumn && styles.cardFootCompact]}>
        <Avatar name={item.name} isDark={isDark} avatar={item.avatar} />
        <View style={styles.cardHeaderText}>
          <Text style={[styles.cardName, { color: c.textPrimary }]} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={[styles.cardCity, { color: c.textSecondary }]} numberOfLines={2}>
            {item.productName || item.city}
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <View ref={revealRef} style={styles.section}>
      <View style={[styles.head, !isMultiColumn && styles.headCompact]}>
        <WebEyebrow align="center">{demo ? "Local demo · Sample reviews" : "Recent reviews"}</WebEyebrow>
        <WebSectionTitle align="center">{HOME_TESTIMONIALS.title}</WebSectionTitle>
      </View>

      {isMultiColumn ? (
        <View style={styles.grid}>{items.map(card)}</View>
      ) : (
        <ScrollView
          horizontal
          tabIndex={0}
          accessibilityLabel={HOME_TESTIMONIALS.title}
          showsHorizontalScrollIndicator={false}
          style={styles.sliderShell}
          contentContainerStyle={styles.sliderRow}
        >
          {items.map(card)}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    width: "100%",
    maxWidth: layout.maxContentWidth,
    alignSelf: "center",
    marginBottom: 0,
  },
  head: {
    alignItems: "center",
    gap: 14,
    marginBottom: Platform.OS === "web" ? 44 : spacing.lg,
  },
  grid: {
    flexDirection: "row",
    gap: 24,
    flexWrap: "wrap",
    justifyContent: "center",
  },
  headCompact: { gap: 9, marginBottom: 20 },
  sliderShell: {
    width: "100%",
    ...Platform.select({ web: { scrollSnapType: "x mandatory" }, default: {} }),
  },
  sliderRow: { gap: 14, paddingBottom: 8 },
  cardCompact: {
    paddingHorizontal: 17,
    paddingTop: 20,
    paddingBottom: 20,
    flexShrink: 0,
    ...Platform.select({
      web: { width: "min(81vw, 370px)", scrollSnapAlign: "start", boxShadow: "none" },
      default: { width: 300 },
    }),
  },
  card: {
    position: "relative",
    overflow: "hidden",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(36, 68, 36, 0.08)",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 30,
    paddingTop: 26,
    paddingBottom: 28,
    ...Platform.select({
      web: { boxShadow: WP.shadow.card },
      default: testimonialCardShadow,
    }),
  },
  cardDark: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderColor: "rgba(255,255,255,0.14)",
  },
  cardGridCell: {
    flexBasis: 250,
    maxWidth: 560,
    flexGrow: 1,
    minWidth: 0,
  },
  cardHalf: { flexBasis: "45%" },
  quoteMark: {
    fontFamily: FONT_HEADING,
    fontSize: 76,
    lineHeight: 64,
    height: 44,
    marginBottom: 6,
  },
  cardFoot: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "rgba(36, 68, 36, 0.08)",
  },
  cardFootCompact: { marginTop: 18, paddingTop: 16, gap: 7 },
  cardQuoteCompact: { fontSize: 17, lineHeight: 25, flexGrow: 1 },
  cardHeaderText: {
    flex: 1,
    minWidth: 0,
  },
  cardName: {
    fontFamily: fonts.bold,
    fontSize: typography.bodySmall + 1,
    letterSpacing: 0.05,
  },
  cardCity: {
    fontFamily: fonts.medium,
    fontSize: typography.caption,
    marginTop: 2,
  },
  cardQuote: {
    fontFamily: FONT_HEADING_SEMI,
    flexGrow: 1,
    fontSize: 18,
    lineHeight: 27,
    letterSpacing: -0.1,
  },
  starRow: {
    marginTop: 18,
    flexDirection: "row",
    gap: 2,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  avatarImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  avatarInitial: {
    fontFamily: FONT_BODY_SEMIBOLD,
    fontSize: 18,
  },
});
