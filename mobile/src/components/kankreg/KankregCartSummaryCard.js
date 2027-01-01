import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../context/ThemeContext";
import { KANKREG_PALETTE } from "../../theme/kankregWeb";
import { FONT_HEADING } from "../../theme/typographyRoles";
import { cartDeliveryLabel } from "../../utils/cartDelivery";
import { formatINR } from "../../utils/currency";
import { CART_UI, fillProductScreen } from "../../content/appContent";
import { fonts, spacing } from "../../theme/tokens";
import { platformShadow } from "../../theme/shadowPlatform";
import KankregCartCouponStrip from "./KankregCartCouponStrip";
import PremiumButton from "../ui/PremiumButton";

/** Web cart aside — premium order summary with gold accent. */
export default function KankregCartSummaryCard({
  subtotal,
  discount = 0,
  discountLabel,
  platformFee = 0,
  deliveryFee = 0,
  deliveryChecked = false,
  deliveryBlocked = false,
  deliveryHint = "",
  total,
  ctaLabel,
  onPress,
  disabled,
  loading,
  showCoupon = false,
  couponBusy = false,
  couponCode,
  onCouponChange,
  onApplyCoupon,
  appliedCouponText,
  itemCount = 0,
}) {
  const { colors: c, isDark } = useTheme();
  const deliveryLabel = cartDeliveryLabel(
    { checked: deliveryChecked, serviceable: !deliveryBlocked, fee: deliveryFee },
    formatINR, "Calculated at checkout", CART_UI.shippingFree
  );

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: isDark ? c.surface : "#FFFFFF",
          borderColor: isDark ? c.border : KANKREG_PALETTE.line,
        },
        isDark ? cardShadowDark : cardShadowLight,
      ]}
    >
      <View style={[styles.accent, { backgroundColor: isDark ? "rgba(52, 211, 153, 0.55)" : KANKREG_PALETTE.gold }]} />
      <Text style={[styles.title, { color: isDark ? c.textPrimary : KANKREG_PALETTE.ink }]}>
        {CART_UI.summaryTitle}
      </Text>
      {itemCount > 0 ? (
        <Text style={styles.itemCount}>
          {itemCount === 1
            ? fillProductScreen(CART_UI.itemCount, { count: "1" })
            : fillProductScreen(CART_UI.itemCountPlural, { count: String(itemCount) })}
        </Text>
      ) : null}

      {showCoupon ? (
        <KankregCartCouponStrip
          busy={couponBusy}
          value={couponCode}
          onChangeText={onCouponChange}
          onApply={onApplyCoupon}
          appliedLabel={appliedCouponText}
        />
      ) : null}

      <View style={styles.lines}>
        <View style={styles.line}>
          <Text style={[styles.label, { color: isDark ? c.textSecondary : KANKREG_PALETTE.inkSoft }]}>
            {CART_UI.stickySubtotalLabel}
          </Text>
          <Text style={[styles.value, { color: isDark ? c.textPrimary : KANKREG_PALETTE.ink }]}>
            {formatINR(subtotal)}
          </Text>
        </View>
        <View style={styles.line}>
          <Text style={[styles.label, { color: isDark ? c.textSecondary : KANKREG_PALETTE.inkSoft }]}>
            {CART_UI.shippingLabel}
          </Text>
          <Text
            style={[
              !deliveryChecked || Number(deliveryFee) > 0 || deliveryBlocked ? styles.value : styles.free,
              {
                color: deliveryBlocked
                  ? c.danger
                  : !deliveryChecked || Number(deliveryFee) > 0
                    ? isDark
                      ? c.textPrimary
                      : KANKREG_PALETTE.ink
                    : undefined,
              },
            ]}
          >
            {deliveryLabel}
          </Text>
        </View>
        {deliveryHint ? (
          <Text style={[styles.hint, { color: deliveryBlocked ? c.danger : KANKREG_PALETTE.inkFaint }]}>
            {deliveryHint}
          </Text>
        ) : null}
        {platformFee > 0 ? (
          <View style={styles.line}>
            <Text style={[styles.label, { color: isDark ? c.textSecondary : KANKREG_PALETTE.inkSoft }]}>
              {CART_UI.serviceFeeLabel}
            </Text>
            <Text style={[styles.value, { color: isDark ? c.textPrimary : KANKREG_PALETTE.ink }]}>
              {formatINR(platformFee)}
            </Text>
          </View>
        ) : null}
        {discount > 0 ? (
          <View style={styles.line}>
            <Text style={[styles.label, styles.discount]}>{discountLabel || "Discount"}</Text>
            <Text style={[styles.value, styles.discount]}>−{formatINR(discount)}</Text>
          </View>
        ) : null}
      </View>

      <View style={[styles.totalBlock, { borderTopColor: isDark ? c.border : KANKREG_PALETTE.line }]}>
        <Text style={[styles.totalBlockLabel, { color: isDark ? c.textMuted : KANKREG_PALETTE.inkFaint }]}>
          {deliveryChecked && !deliveryBlocked ? CART_UI.totalLabel : "Estimated total"}
        </Text>
        <Text style={[styles.totalBlockValue, { color: isDark ? c.textPrimary : KANKREG_PALETTE.ink }]}>
          {formatINR(total)}
        </Text>
      </View>

      <View style={[styles.trustRow, { borderTopColor: isDark ? c.border : KANKREG_PALETTE.line }]}>
        <Ionicons name="shield-checkmark-outline" size={13} color={KANKREG_PALETTE.green} />
        <Text style={[styles.trustText, { color: isDark ? c.textMuted : KANKREG_PALETTE.inkFaint }]}>
          Secure checkout
        </Text>
      </View>

      <PremiumButton
        label={String(ctaLabel || CART_UI.payCta).replace(/\s*[→›»]+\s*$/, "")}
        fullWidth
        size="lg"
        iconRight="arrow-forward"
        onPress={onPress}
        disabled={disabled}
        loading={loading}
        style={{ marginTop: spacing.md }}
      />
    </View>
  );
}

const cardShadowLight = platformShadow({
  web: { boxShadow: "none" },
  default: {},
});

const cardShadowDark = platformShadow({
  web: { boxShadow: "none" },
  default: {},
});

const styles = StyleSheet.create({
  card: {
    borderRadius: 0,
    padding: spacing.md + 4,
    gap: spacing.sm,
    borderWidth: 0,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
    width: "100%",
    flexDirection: "column",
  },
  accent: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 2,
  },
  title: {
    fontFamily: FONT_HEADING,
    fontSize: 20,
    fontWeight: "600",
    letterSpacing: -0.3,
    marginTop: 4,
  },
  itemCount: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: KANKREG_PALETTE.goldDeep,
    marginTop: -4,
    marginBottom: spacing.xs,
  },
  lines: {
    gap: 10,
    marginTop: spacing.xs,
  },
  line: {
    flexDirection: "row",
    gap: 10,
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: {
    fontFamily: fonts.regular,
    fontSize: 14,
  },
  value: {
    flexShrink: 1,
    textAlign: "right",
    fontFamily: fonts.semibold,
    fontSize: 14,
  },
  free: {
    fontFamily: fonts.bold,
    fontSize: 14,
    color: KANKREG_PALETTE.green,
    letterSpacing: 0.3,
  },
  hint: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 15,
    marginTop: -2,
  },
  discount: {
    color: KANKREG_PALETTE.green,
  },
  totalBlock: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: spacing.sm,
    paddingTop: spacing.sm,
    marginTop: spacing.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  totalBlockLabel: {
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 10,
    letterSpacing: 0.9,
    textTransform: "uppercase",
  },
  totalBlockValue: {
    flexShrink: 0,
    fontFamily: FONT_HEADING,
    fontSize: 24,
    letterSpacing: -0.4,
  },
  trustRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingTop: spacing.sm,
    marginTop: spacing.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  trustText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 10,
    lineHeight: 14,
  },
});
