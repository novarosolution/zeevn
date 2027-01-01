import React, { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useKankregLayout } from "../../theme/kankregBreakpoints";

const GAP = 12;
const PEEK = 36;

/**
 * Phone-web snap carousel — one card in view with a peek of the next.
 * `renderItem(item, { width })` must return a card sized to the given width.
 */
export default function WebPhoneSnapCarousel({
  items = [],
  renderItem,
  keyExtractor = (item, i) => item?.key ?? String(i),
  style,
}) {
  const { width, pageGutterClamp } = useKankregLayout();
  const [index, setIndex] = useState(0);

  const viewport = Math.min(width, 520);
  const cardWidth = Math.max(240, viewport - pageGutterClamp - PEEK - GAP);
  const step = cardWidth + GAP;

  const onScroll = (e) => {
    const next = Math.round(e.nativeEvent.contentOffset.x / step);
    if (next !== index) setIndex(Math.max(0, Math.min(items.length - 1, next)));
  };

  if (!items.length) return null;

  return (
    <View style={[styles.wrap, style]}>
      <ScrollView
        tabIndex={0}
        horizontal
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        decelerationRate="fast"
        snapToInterval={step}
        snapToAlignment="start"
        contentContainerStyle={[
          styles.row,
          { paddingLeft: pageGutterClamp, paddingRight: pageGutterClamp },
        ]}
      >
        {items.map((item, i) => (
          <View key={keyExtractor(item, i)} style={{ width: cardWidth }}>
            {renderItem(item, { width: cardWidth, index: i, active: i === index })}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: "100%",
  },
  row: {
    flexDirection: "row",
    gap: GAP,
    alignItems: "stretch",
  },
});
