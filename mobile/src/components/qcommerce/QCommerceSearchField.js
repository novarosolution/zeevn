import React, { forwardRef } from "react";
import { Platform, Pressable, StyleSheet, TextInput, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../context/ThemeContext";
import { SEARCH_PLACEHOLDER } from "../../constants/brand";
import { fonts, getSemanticColors, icon, semanticRadius, spacing, typography } from "../../theme/tokens";
import { platformShadow } from "../../theme/shadowPlatform";
import { ALCHEMY } from "../../theme/customerAlchemy";

/**
 * Zepto/Blinkit-style pill search: grey fill, search icon, optional clear.
 * `premium` — editorial gold/cream treatment for the home hero.
 */
export default forwardRef(function QCommerceSearchField(
  {
    value,
    onChangeText,
    placeholder = SEARCH_PLACEHOLDER,
    onClear,
    premium = false,
    autoFocus = false,
  },
  ref
) {
  const { colors: c, isDark } = useTheme();
  const semantic = getSemanticColors(c);
  return (
    <Pressable
      style={({ hovered }) => [
        styles.wrap,
        premium ? styles.wrapPremium : null,
        {
          backgroundColor: premium && !isDark ? ALCHEMY.cardBg : c.searchBarFill,
          borderColor: premium ? "rgba(31, 92, 71, 0.35)" : c.searchBarBorder,
        },
        hovered && Platform.OS === "web"
          ? { borderColor: premium ? "rgba(31, 92, 71, 0.5)" : semantic.border.accent, backgroundColor: c.surface }
          : null,
        premium
          ? platformShadow({
              web: {
                boxShadow:
                  "0 10px 34px rgba(22, 69, 51, 0.12), inset 0 1px 0 rgba(255,255,255,0.85)",
              },
              ios: {
                shadowColor: "#3D2A12",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.09,
                shadowRadius: 14,
              },
              android: { elevation: 3 },
            })
          : platformShadow({
              web: { boxShadow: "0 6px 22px rgba(28, 25, 23, 0.06), inset 0 1px 0 rgba(255,255,255,0.65)" },
              ios: {
                shadowColor: "#1C1917",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.04,
                shadowRadius: 8,
              },
              android: { elevation: 1 },
            }),
      ]}
    >
      <Ionicons
        name="search"
        size={icon.md}
        color={premium && !isDark ? ALCHEMY.brownMuted : semantic.text.secondary}
        style={styles.searchIcon}
      />
      <TextInput
        ref={ref}
        style={[styles.input, { color: c.textPrimary, fontFamily: fonts.regular }]}
        accessibilityLabel={placeholder}
        placeholder={placeholder}
        placeholderTextColor={c.textMuted}
        value={value}
        onChangeText={onChangeText}
        returnKeyType="search"
        autoCorrect={false}
        autoCapitalize="none"
        autoFocus={autoFocus}
        clearButtonMode={Platform.OS === "ios" ? "while-editing" : "never"}
      />
      {value?.trim() && onClear ? (
        <TouchableOpacity onPress={onClear} hitSlop={10} accessibilityLabel="Clear search" style={styles.clearBtn}>
          <Ionicons name="close-circle" size={icon.md} color={semantic.text.secondary} />
        </TouchableOpacity>
      ) : null}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: semanticRadius.full,
    borderWidth: 1,
    paddingLeft: spacing.md,
    paddingRight: spacing.sm,
    paddingVertical: Platform.OS === "web" ? 10 : 8,
    ...Platform.select({
      web: { transition: "border-color 0.18s ease, background-color 0.18s ease, box-shadow 0.18s ease" },
      default: {},
    }),
  },
  wrapPremium: {
    paddingVertical: Platform.OS === "web" ? 12 : 11,
    paddingLeft: spacing.lg,
  },
  searchIcon: {
    marginRight: spacing.sm,
    opacity: 0.9,
  },
  input: {
    flex: 1,
    fontSize: typography.body,
    paddingVertical: Platform.OS === "android" ? 4 : 6,
    minHeight: Platform.OS === "web" ? 22 : undefined,
  },
  clearBtn: {
    borderRadius: semanticRadius.full,
    padding: 2,
  },
});
