import React, { useMemo } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useTheme } from "../../context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { ADMIN_FONT, getAdminChrome } from "../../theme/adminLayout";

/**
 * Responsive admin table — horizontal scroll on narrow screens.
 * columns: { key, label, flex?, width?, align?, render?(row) }
 *
 * When `onRowPress` is set, rows are clickable but must not nest inner buttons (web hydration).
 * Use `actionDecorative` on column builders so action cells render as text only.
 */
export default function AdminDataTable({ columns, rows, keyExtractor, onRowPress, compact }) {
  const { colors: c, isDark } = useTheme();
  const chrome = useMemo(() => getAdminChrome(c, isDark), [c, isDark]);
  const styles = useMemo(() => createStyles(chrome, Boolean(onRowPress)), [chrome, onRowPress]);
  const getKey = keyExtractor || ((row, i) => String(row.id || row._id || i));

  // Recent orders have ten columns. Narrow screens show the same fields as labelled rows.
  if (compact && Platform.OS === "web" && rows.length && onRowPress) {
    return (
      <View style={styles.table}>
        {rows.map((row, index) => (
          <Pressable key={getKey(row, index)} onPress={() => onRowPress(row)}
            accessibilityRole="button" accessibilityLabel={"Open order " + (row.orderNumber || row._id || index + 1)}
            style={({ hovered, pressed }) => [styles.record, (hovered || pressed) && styles.trHover]}>
            {columns.filter((col) => col.label).map((col) => {
              const cell = col.render ? col.render(row) : row[col.key];
              return (
                <View key={col.key} style={styles.recordLine}>
                  <Text style={styles.recordName}>{col.label}</Text>
                  <View style={{ flex: 1, minWidth: 0, alignItems: "flex-end" }}>
                    {typeof cell === "string" || typeof cell === "number"
                      ? <Text style={[styles.tdText, col.strong && styles.tdStrong]}>{cell}</Text> : cell}
                  </View>
                </View>
              );
            })}
            <Text style={styles.recordOpen}>View order →</Text>
          </Pressable>
        ))}
      </View>
    );
  }

  return (
    <ScrollView horizontal={compact} showsHorizontalScrollIndicator={compact} style={compact ? styles.hScroll : null}>
      <View style={[styles.table, compact && styles.tableMin]}>
        <View style={styles.headRow}>
          {columns.map((col) => (
            <View
              key={col.key}
              style={[
                styles.th,
                col.flex ? { flex: col.flex } : null,
                col.width ? { width: col.width, flex: 0 } : null,
                col.align === "right" ? styles.alignRight : null,
              ]}
            >
              <Text style={styles.thText}>{col.label}</Text>
            </View>
          ))}
        </View>
        {rows.map((row, rowIdx) => {
          const cells = columns.map((col) => {
            const raw = col.render ? col.render(row) : row[col.key];
            const content =
              typeof raw === "string" || typeof raw === "number" ? (
                <Text style={[styles.tdText, col.strong && styles.tdStrong]} numberOfLines={2}>
                  {raw}
                </Text>
              ) : (
                raw
              );
            return (
              <View
                key={col.key}
                style={[
                  styles.td,
                  col.flex ? { flex: col.flex } : null,
                  col.width ? { width: col.width, flex: 0 } : null,
                  col.align === "right" ? styles.alignRight : null,
                ]}
              >
                {content}
              </View>
            );
          });

          if (onRowPress) {
            return (
              <Pressable
                key={getKey(row, rowIdx)}
                onPress={() => onRowPress(row)}
                accessibilityRole={Platform.OS === "web" ? "link" : "button"}
                accessibilityLabel={"Open " + (row.name || row.orderNumber || row._id || "row " + (rowIdx + 1))}
                style={({ pressed, hovered }) => [
                  styles.tr,
                  styles.trInteractive,
                  hovered && Platform.OS === "web" ? styles.trHover : null,
                  pressed ? styles.trPressed : null,
                ]}
              >
                {cells}
              </Pressable>
            );
          }

          return (
            <View key={getKey(row, rowIdx)} style={styles.tr}>
              {cells}
            </View>
          );
        })}
        {rows.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="file-tray-outline" size={22} color={chrome.inkFaint} />
            <Text style={styles.emptyText}>No records yet</Text>
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}

function createStyles(chrome, interactive) {
  return StyleSheet.create({
    record: { padding: 16, gap: 9, borderBottomColor: chrome.line, borderBottomWidth: 1 },
    recordLine: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 10 },
    recordName: { color: chrome.inkSoft, minWidth: 80, fontSize: 13, fontFamily: ADMIN_FONT.medium },
    recordOpen: { color: chrome.linkOnText, fontSize: 14, fontFamily: ADMIN_FONT.semibold, marginTop: 4 },
    hScroll: { marginHorizontal: -6 },
    table: { width: "100%" },
    tableMin: { minWidth: 640 },
    headRow: {
      flexDirection: "row",
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: chrome.line,
      paddingVertical: 0,
      backgroundColor: Platform.select({ web: chrome.paper, default: "transparent" }),
      ...Platform.select({
        web: {
          position: "sticky",
          top: 0,
          zIndex: 2,
        },
        default: {},
      }),
    },
    th: {
      flex: 1,
      paddingHorizontal: Platform.select({ web: 14, default: 10 }),
      paddingVertical: Platform.select({ web: 12, default: 9 }),
      minWidth: 72,
    },
    thText: {
      fontSize: 10,
      letterSpacing: 0.8,
      textTransform: "uppercase",
      color: chrome.inkFaint,
      fontFamily: ADMIN_FONT.semibold,
    },
    tr: {
      flexDirection: "row",
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: chrome.lineSoft,
    },
    trInteractive: interactive
      ? Platform.select({
          web: {
            cursor: "pointer",
            transition: "background-color 0.12s ease, box-shadow 0.12s ease",
          },
          default: {},
        })
      : {},
    trHover: {
      backgroundColor: chrome.rowHover,
      ...Platform.select({ web: { boxShadow: `inset 3px 0 0 ${chrome.goldDeep}` }, default: {} }),
    },
    trPressed: {
      backgroundColor: chrome.rowHover,
      ...Platform.select({ web: { opacity: 0.92 }, default: {} }),
    },
    td: {
      flex: 1,
      paddingHorizontal: Platform.select({ web: 14, default: 10 }),
      paddingVertical: Platform.select({ web: 13, default: 11 }),
      justifyContent: "center",
      minWidth: 72,
    },
    tdText: {
      fontSize: Platform.select({ web: 13, default: 12.5 }),
      color: chrome.inkSoft,
      fontFamily: ADMIN_FONT.regular,
      lineHeight: 18,
      fontVariant: ["tabular-nums"],
    },
    tdStrong: {
      color: chrome.ink,
      fontFamily: ADMIN_FONT.semibold,
    },
    alignRight: { alignItems: "flex-end" },
    empty: { padding: 28, alignItems: "center", gap: 6 },
    emptyText: { fontSize: 13, color: chrome.inkFaint, fontFamily: ADMIN_FONT.medium },
  });
}
