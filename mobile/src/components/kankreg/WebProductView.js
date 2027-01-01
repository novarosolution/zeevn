import React, { useMemo } from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { HomeCatalogGridCard } from "../home/HomeCatalogProductViews";
import CatalogGridReveal from "./CatalogGridReveal";
import SectionReveal from "../motion/SectionReveal";
import { SectionHeader } from "../home/editorial";
import PremiumButton from "../ui/PremiumButton";
import PremiumInput from "../ui/PremiumInput";
import PremiumErrorBanner from "../ui/PremiumErrorBanner";
import ProgressiveProductImage from "../ui/ProgressiveProductImage";
import { useTheme } from "../../context/ThemeContext";
import { useKankregLayout } from "../../theme/kankregBreakpoints";
import { ALCHEMY } from "../../theme/customerAlchemy";
import { FONT_BODY_SEMIBOLD, FONT_HEADING, FONT_PRICE } from "../../theme/typographyRoles";
import {
  HOME_SPACE,
  HOME_TYPE,
  homeEditorialInk,
  homeEditorialMuted,
} from "../../theme/homeEditorial";
import { KANKREG_PALETTE } from "../../theme/kankregWeb";
import {
  getProductSectionImageUri,
  getProductThumbImageUri,
} from "../../utils/image";
import { PRODUCT_SCREEN } from "../../content/appContent";
import { getProductCardFlags } from "../../utils/productAvailability";
import { resolveProductPageContent } from "../../utils/resolveProductPageContent";
import {
  ProductFaqSection,
  ProductIngredientsCard,
  ProductPullQuoteBlock,
  ProductShippingCard,
  ProductStorageCard,
  ProductUsageGrid,
  ProductWhyZeevan,
} from "../product/ProductPageExtras";
import { fonts, radius, spacing } from "../../theme/tokens";

import WebProductOverview from "../product/WebProductOverview";

function renderStarRow(rating, size = 13) {
  const filled = Math.round(Math.min(5, Math.max(0, rating)));
  return (
    <Text style={{ color: KANKREG_PALETTE.goldBright, fontSize: size, letterSpacing: 1.5 }}>
      {"★".repeat(filled)}
      {"☆".repeat(5 - filled)}
    </Text>
  );
}

function ProductFeatureCard({ icon, title, subtitle, styles, isDark, cardStyle }) {
  return (
    <View
      style={[styles.featCard, cardStyle, isDark && styles.featCardDark]}
    >
      <View style={styles.featIcon}>
        <Ionicons name={icon} size={20} color={KANKREG_PALETTE.green} />
      </View>
      <Text style={[styles.featTitle, { color: isDark ? "#f5efe4" : KANKREG_PALETTE.ink }]}>{title}</Text>
      <Text style={styles.featSub}>{subtitle}</Text>
    </View>
  );
}

function ProductProcessStep({ step, index, isDark, styles }) {
  const ink = homeEditorialInk(isDark);
  const muted = homeEditorialMuted(isDark);
  const label = String(step || "").trim();
  if (!label) return null;
  return (
    <View style={[styles.processCard, isDark && styles.processCardDark]}>
      <View style={styles.processBadge}>
        <Text style={styles.processBadgeText}>{String(index + 1).padStart(2, "0")}</Text>
      </View>
      <Text style={[styles.processCardText, { color: ink }]}>{label}</Text>
      <Text style={[styles.processCardMeta, { color: muted }]}>
        Step {index + 1}
      </Text>
    </View>
  );
}

export default function WebProductView(props) {
  const {
    product, navigation, liveRatingAvg, reviewCountDisplay,
    relatedProducts,
    getItemQuantity,
    onAddRelated,
    onRemoveRelated,
    reviews = [],
    reviewRating,
    onReviewRatingChange,
    reviewComment,
    onReviewCommentChange,
    reviewBusy,
    reviewSuccess,
    reviewError,
    onSubmitReview,
    isAuthenticated,
    shelfMatch,
  } = props;
  const { colors: c, isDark } = useTheme();
  const { useProductSplit, isXs, isMd } = useKankregLayout();
  const styles = useMemo(() => createStyles(c, isDark), [c, isDark]);
  const ink = homeEditorialInk(isDark);
  const muted = homeEditorialMuted(isDark);
  const pageContent = useMemo(
    () => resolveProductPageContent(product, { shelfMatch }),
    [product, shelfMatch]
  );
  const {
    story,
    showStoryLegend,
    featureCards,
    nutrition: nutritionSection,
    reviewsSection,
    showStorySection,
    showNutritionSection,
    ui: pageUi,
    ingredients,
    storage,
    shipping,
    whyZeevan,
    faq,
    usageRituals,
    processSteps,
    processTitle,
    highlightQuote,
    showRichExtras,
    showIngredients,
    showStorage,
    showShipping,
    showWhyZeevan,
    showFaq,
  } = pageContent;

  const lifestyleImage = useMemo(() => {
    const raw = String(product?.lifestyleImage || "").trim();
    return raw && raw !== product?.image ? getProductSectionImageUri(raw) : "";
  }, [product?.lifestyleImage, product?.image]);
  if (Platform.OS !== "web") return null;

  const visibleReviews = (reviews || []).slice(0, isMd ? 6 : 3);

  return (
    <View style={styles.page}>
      <WebProductOverview {...props} pageContent={pageContent} isDark={isDark} />

      {showStorySection && (story.title || story.kick || showStoryLegend || featureCards.length) ? (
        <SectionReveal immediate delay={260} preset="fade-up" style={styles.sectionBlock}>
          <View style={[styles.secBlock, isDark && styles.secBlockDark]}>
            {story.kick ? <Text style={[styles.secKick, { color: muted }]}>{story.kick}</Text> : null}
            {story.title ? <Text style={[styles.secTitle, { color: ink }]}>{story.title}</Text> : null}
            {showStoryLegend ? (
              <Text style={[styles.secLegend, { color: muted }]}>{story.legend}</Text>
            ) : null}
            {featureCards.length > 0 ? (
              <View
                style={[
                  styles.featGrid,
                  useProductSplit ? styles.featGridDesktop : isXs ? styles.featGridMobile : styles.featGridTablet,
                ]}
              >
                {featureCards.map((feat, idx) => (
                  <ProductFeatureCard
                    key={`${feat.title}-${idx}`}
                    {...feat}
                    styles={styles}
                    isDark={isDark}
                    cardStyle={
                      useProductSplit
                        ? styles.featCardDesktop
                        : isXs
                          ? styles.featCardMobile
                          : styles.featCardTablet
                    }
                  />
                ))}
              </View>
            ) : null}
          </View>
        </SectionReveal>
      ) : null}

      {showRichExtras && (highlightQuote || processSteps.length || lifestyleImage || usageRituals.length) ? (
        <SectionReveal immediate delay={320} preset="fade-up" style={styles.sectionBlock}>
          <View style={styles.richExtras}>
            <ProductPullQuoteBlock quote={highlightQuote || product?.highlightQuote} isDark={isDark} />
            {processSteps.length ? (
              <View style={styles.processWrap}>
                {processTitle ? (
                  <Text style={[styles.processTitle, { color: muted }]}>{processTitle}</Text>
                ) : null}
                <View style={[styles.processGrid, isMd && styles.processGridDesktop]}>
                  {processSteps.map((step, stepIdx) => (
                    <ProductProcessStep
                      key={`${step}-${stepIdx}`}
                      step={step}
                      index={stepIdx}
                      isDark={isDark}
                      styles={styles}
                    />
                  ))}
                </View>
              </View>
            ) : null}
            {lifestyleImage ? (
              <View style={styles.lifestyleWrap}>
                <ProgressiveProductImage
                  uri={lifestyleImage}
                  previewUri={getProductThumbImageUri(product?.lifestyleImage)}
                  style={styles.lifestyleImage}
                  contentFit="cover"
                  rounded={16}
                />
              </View>
            ) : null}
            {usageRituals.length > 0 ? (
              <ProductUsageGrid
                items={usageRituals}
                isDark={isDark}
                eyebrow={pageUi.usageEyebrow}
                title={pageUi.usageTitle}
                ink={ink}
                muted={muted}
              />
            ) : null}
          </View>
        </SectionReveal>
      ) : null}

      {showIngredients ? (
        <SectionReveal immediate delay={340} preset="fade-up" style={styles.sectionBlock}>
          <View style={[styles.secBlock, isDark && styles.secBlockDark]}>
            <ProductIngredientsCard
              ingredients={ingredients}
              isDark={isDark}
              eyebrow={pageUi.ingredientsEyebrow}
              title={pageUi.ingredientsTitle}
            />
          </View>
        </SectionReveal>
      ) : null}

      {showStorage ? (
        <SectionReveal immediate delay={360} preset="fade-up" style={styles.sectionBlock}>
          <View style={[styles.secBlock, isDark && styles.secBlockDark]}>
            <ProductStorageCard
              storage={storage}
              isDark={isDark}
              eyebrow={pageUi.storageEyebrow}
              title={pageUi.storageTitle}
            />
          </View>
        </SectionReveal>
      ) : null}

      {showNutritionSection && nutritionSection && !product.isLocalDemo ? (
        <SectionReveal immediate delay={380} preset="fade-up" style={styles.sectionBlock}>
          <View style={[styles.nutriGrid, useProductSplit ? null : styles.nutriGridStack]}>
            <View style={styles.nutriCol}>
              {nutritionSection.kick ? (
                <Text style={[styles.secKick, { color: muted }]}>{nutritionSection.kick}</Text>
              ) : null}
              {nutritionSection.title ? (
                <Text style={[styles.secTitle, styles.nutriTitle, { color: ink }]}>{nutritionSection.title}</Text>
              ) : null}
              {nutritionSection.rows?.length ? (
                <View style={[styles.ntable, isDark && styles.ntableDark]}>
                  <View style={styles.ntableHead}>
                    <Text style={styles.ntableHeadTitle}>{nutritionSection.tableHead}</Text>
                    {nutritionSection.tableSub ? (
                      <Text style={styles.ntableHeadSub}>{nutritionSection.tableSub}</Text>
                    ) : null}
                  </View>
                  {nutritionSection.rows.map((row) => (
                    <View key={row.label} style={[styles.ntableRow, isDark && styles.ntableRowDark]}>
                      <Text style={[styles.ntableLabel, { color: isDark ? "#d8cdb8" : KANKREG_PALETTE.inkSoft }]}>
                        {row.label}
                      </Text>
                      <Text style={[styles.ntableValue, { color: ink }]}>{row.value}</Text>
                    </View>
                  ))}
                </View>
              ) : null}
            </View>
            {nutritionSection.card?.title || nutritionSection.card?.body ? (
              <View style={[styles.qrcard, isDark && styles.qrcardDark]}>
                {nutritionSection.card.title ? (
                  <Text style={[styles.qrcardTitle, { color: ink }]}>{nutritionSection.card.title}</Text>
                ) : null}
                {nutritionSection.card.body ? (
                  <Text style={[styles.qrcardBody, { color: muted }]}>{nutritionSection.card.body}</Text>
                ) : null}
                {nutritionSection.card.tags?.length ? (
                  <View style={styles.miniTags}>
                    {nutritionSection.card.tags.map((tag) => (
                      <View key={tag} style={styles.miniTag}>
                        <Text style={styles.miniTagText}>{tag}</Text>
                      </View>
                    ))}
                  </View>
                ) : null}
                {nutritionSection.card.footer ? (
                  <Text style={[styles.qrcardFoot, { color: muted }]}>{nutritionSection.card.footer}</Text>
                ) : null}
              </View>
            ) : null}
          </View>
        </SectionReveal>
      ) : null}

      {showShipping ? (
        <SectionReveal immediate delay={400} preset="fade-up" style={styles.sectionBlock}>
          <View style={[styles.secBlock, isDark && styles.secBlockDark]}>
            <ProductShippingCard
              shipping={shipping}
              isDark={isDark}
              eyebrow={pageUi.shippingEyebrow}
              title={pageUi.shippingTitle}
            />
          </View>
        </SectionReveal>
      ) : null}

      {showWhyZeevan ? (
        <SectionReveal immediate delay={420} preset="fade-up" style={styles.sectionBlock}>
          <View style={[styles.secBlock, isDark && styles.secBlockDark]}>
            <ProductWhyZeevan
              whyZeevan={whyZeevan}
              isDark={isDark}
              eyebrow={pageUi.whyEyebrow}
              title={pageUi.whyTitle}
            />
          </View>
        </SectionReveal>
      ) : null}

      {showFaq ? (
        <SectionReveal immediate delay={430} preset="fade-up" style={styles.sectionBlock}>
          <View style={[styles.secBlock, isDark && styles.secBlockDark]}>
            <ProductFaqSection faq={faq} isDark={isDark} eyebrow={pageUi.faqEyebrow} title={pageUi.faqTitle} />
          </View>
        </SectionReveal>
      ) : null}

      {!product.isLocalDemo && <SectionReveal immediate delay={440} preset="fade-up" style={styles.sectionBlock}>
        <View style={[styles.reviewsPanel, isDark && styles.reviewsPanelDark]}>
          <Text style={[styles.secKick, { color: muted }]}>{reviewsSection.kick}</Text>
          <Text style={[styles.secTitle, { color: ink }]}>{reviewsSection.title}</Text>

          {liveRatingAvg > 0 ? (
            <View style={styles.revTop}>
              <Text style={[styles.revBig, { color: ink }]}>{liveRatingAvg.toFixed(1)}</Text>
              <View>
                {renderStarRow(liveRatingAvg, 18)}
                <Text style={[styles.revTopMeta, { color: muted }]}>
                  Based on {reviewCountDisplay} review{reviewCountDisplay === 1 ? "" : "s"}
                </Text>
              </View>
            </View>
          ) : (
            <Text style={[styles.revTopMeta, { color: muted, marginTop: 8 }]}>{PRODUCT_SCREEN.reviewsEmptySubtitle}</Text>
          )}

          {reviewError ? (
            <View style={styles.bannerWrap}>
              <PremiumErrorBanner severity="error" message={reviewError} compact />
            </View>
          ) : null}
          {reviewSuccess ? (
            <View style={styles.bannerWrap}>
              <PremiumErrorBanner severity="success" message={reviewSuccess} compact />
            </View>
          ) : null}

          <View style={[styles.revCards, useProductSplit && styles.revCardsDesktop]}>
            {visibleReviews.map((r, idx) => {
              const name = String(r.userName || "Customer").trim() || "Customer";
              const comment = String(r.comment || "").trim();
              const rt = Number(r.rating || 0);
              return (
                <View key={`${r._id || idx}`} style={[styles.revCard, isDark && styles.revCardDark]}>
                  {renderStarRow(rt, 14)}
                  <Text style={[styles.revQuote, { color: isDark ? "#d8cdb8" : KANKREG_PALETTE.inkSoft }]}>
                    {`"${comment || PRODUCT_SCREEN.reviewNoWrittenNote}"`}
                  </Text>
                  <Text style={[styles.revWho, { color: muted }]}>{name}</Text>
                </View>
              );
            })}
          </View>

          <SectionReveal delay={120} preset="fade-up">
          <View style={styles.composer}>
            <View style={styles.starPick}>
              {[1, 2, 3, 4, 5].map((value) => (
                <TouchableOpacity key={value} accessibilityRole="button" accessibilityLabel={`Rate ${value} out of 5`} onPress={() => onReviewRatingChange?.(value)} hitSlop={8}>
                  <Ionicons
                    name={value <= reviewRating ? "star" : "star-outline"}
                    size={24}
                    color={value <= reviewRating ? ALCHEMY.gold : c.textMuted}
                  />
                </TouchableOpacity>
              ))}
            </View>
            <PremiumInput
              label={PRODUCT_SCREEN.reviewComposerNoteLabel}
              value={reviewComment}
              onChangeText={onReviewCommentChange}
              placeholder={PRODUCT_SCREEN.reviewComposerPlaceholder}
              multiline
              numberOfLines={3}
              iconLeft="chatbubble-outline"
            />
            <PremiumButton
              label={reviewBusy ? PRODUCT_SCREEN.reviewPosting : PRODUCT_SCREEN.reviewPost}
              variant="primary"
              size="sm"
              loading={reviewBusy}
              disabled={reviewBusy}
              onPress={() => {
                if (!isAuthenticated) {
                  navigation.navigate("Login");
                  return;
                }
                onSubmitReview?.();
              }}
              style={styles.reviewSubmit}
            />
          </View>
          </SectionReveal>
        </View>
      </SectionReveal>}

      {relatedProducts.length > 0 ? (
        <SectionReveal immediate delay={500} preset="fade-up" style={styles.sectionBlock}>
          <SectionHeader eyebrow={pageUi.relatedEyebrow} title={pageUi.relatedTitle} compact />
          <CatalogGridReveal variant="storefront">
            {relatedProducts.map((item, idx) => {
              const flags = getProductCardFlags(item, PRODUCT_SCREEN.comingSoonNoteFallback);
              return (
              <HomeCatalogGridCard
                key={item.id}
                idx={idx}
                item={item}
                variant="editorial"
                compact={isXs}
                navigation={navigation}
                quantity={getItemQuantity(item.id)}
                styles={relatedGridStyles}
                isOutOfStock={flags.isOutOfStock}
                isAvailableAtCounter={flags.isAvailableAtCounter}
                isComingSoon={flags.isComingSoon}
                comingSoonNote={flags.comingSoonNote}
                onAddToCart={() => onAddRelated(item)}
                onRemoveFromCart={() => onRemoveRelated(item.id)}
              />
            );})}
          </CatalogGridReveal>
        </SectionReveal>
      ) : null}

    </View>
  );
}

const relatedGridStyles = StyleSheet.create({
  productGridWrap: {},
  productGridCell: {},
  productListRow: {},
});

function createStyles(c, isDark) {
  return StyleSheet.create({
    page: {
      width: "100%",
      maxWidth: 1200,
      alignSelf: "center",
      position: "relative",
      paddingBottom: HOME_SPACE.lg,
    },
    richExtras: {
      gap: HOME_SPACE.md,
      borderTopWidth: 1,
      borderTopColor: isDark ? c.border : KANKREG_PALETTE.line,
      paddingTop: 28,
    },
    secBlock: {
      borderTopWidth: 1,
      borderTopColor: isDark ? c.border : KANKREG_PALETTE.line,
      paddingTop: 46,
      paddingBottom: 10,
    },
    secBlockDark: {},
    secKick: {
      fontFamily: fonts.bold,
      fontSize: 12,
      letterSpacing: 2.5,
      textTransform: "uppercase",
      marginBottom: 10,
    },
    secTitle: {
      fontFamily: FONT_HEADING,
      fontSize: 30,
      fontWeight: "600",
      letterSpacing: -0.4,
      lineHeight: 36,
      marginBottom: 14,
      maxWidth: 640,
    },
    secLegend: {
      fontSize: 15,
      lineHeight: 24,
      fontFamily: fonts.regular,
      maxWidth: 720,
      marginBottom: 8,
    },
    featGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 16,
      marginTop: 30,
    },
    featGridDesktop: {},
    featGridTablet: {},
    featGridMobile: {
      flexDirection: "column",
    },
    featCard: {
      flexGrow: 0,
      flexShrink: 0,
      backgroundColor: isDark ? c.surface : "#FFFFFF",
      borderWidth: 1,
      borderColor: "#F0E8D7",
      borderRadius: 16,
      padding: 18,
      alignItems: "center",
    },
    featCardDark: {
      borderColor: c.border,
      backgroundColor: "rgba(255,255,255,0.03)",
    },
    featCardDesktop: {
      width: "23%",
      minWidth: 140,
    },
    featCardTablet: {
      width: "48%",
      minWidth: 140,
    },
    featCardMobile: {
      width: "100%",
    },
    featIcon: {
      width: 46,
      height: 46,
      borderRadius: 13,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "rgba(31,77,54,0.08)",
      marginBottom: 11,
    },
    featTitle: {
      fontFamily: FONT_HEADING,
      fontSize: 15,
      fontWeight: "600",
      textAlign: "center",
    },
    featSub: {
      fontFamily: fonts.regular,
      fontSize: 12,
      color: KANKREG_PALETTE.inkFaint,
      textAlign: "center",
      marginTop: 3,
    },
    nutriGrid: {
      flexDirection: "row",
      gap: 40,
      alignItems: "flex-start",
      borderTopWidth: 1,
      borderTopColor: isDark ? c.border : KANKREG_PALETTE.line,
      paddingTop: 46,
      paddingBottom: 10,
    },
    nutriGridStack: {
      flexDirection: "column",
    },
    nutriCol: {
      flex: 1.1,
      minWidth: 280,
    },
    nutriTitle: {
      marginBottom: 18,
    },
    ntable: {
      borderWidth: 1,
      borderColor: KANKREG_PALETTE.line,
      borderRadius: 18,
      overflow: "hidden",
      backgroundColor: isDark ? c.surface : "#FFFFFF",
    },
    ntableDark: {
      borderColor: c.border,
    },
    ntableHead: {
      backgroundColor: KANKREG_PALETTE.green,
      paddingVertical: 14,
      paddingHorizontal: 18,
    },
    ntableHeadTitle: {
      fontFamily: FONT_HEADING,
      fontWeight: "600",
      fontSize: 17,
      color: "#F4E9C9",
    },
    ntableHeadSub: {
      fontFamily: fonts.regular,
      fontSize: 12,
      color: "rgba(244,233,201,0.85)",
      marginTop: 2,
    },
    ntableRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      paddingVertical: 12,
      paddingHorizontal: 18,
      borderBottomWidth: 1,
      borderBottomColor: "#F0E8D7",
    },
    ntableRowDark: {
      borderBottomColor: c.border,
    },
    ntableLabel: {
      fontSize: 14,
      fontFamily: fonts.regular,
    },
    ntableValue: {
      fontFamily: FONT_BODY_SEMIBOLD,
      fontWeight: "600",
      fontSize: 14,
    },
    qrcard: {
      flex: 0.9,
      minWidth: 260,
      backgroundColor: isDark ? "rgba(255,255,255,0.03)" : "#F5F5F5",
      borderWidth: 1,
      borderColor: KANKREG_PALETTE.line,
      borderRadius: 18,
      padding: 22,
    },
    qrcardDark: {
      borderColor: c.border,
    },
    qrcardTitle: {
      fontFamily: FONT_HEADING,
      fontWeight: "600",
      fontSize: 19,
    },
    qrcardBody: {
      fontSize: 14,
      lineHeight: 22,
      marginTop: 8,
      fontFamily: fonts.regular,
    },
    miniTags: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 10,
      marginTop: 14,
    },
    miniTag: {
      backgroundColor: "rgba(44,107,74,0.1)",
      paddingHorizontal: 11,
      paddingVertical: 6,
      borderRadius: 99,
    },
    miniTagText: {
      fontFamily: fonts.bold,
      fontSize: 11.5,
      color: KANKREG_PALETTE.green,
    },
    qrcardFoot: {
      fontSize: 13,
      lineHeight: 20,
      marginTop: 14,
      fontFamily: fonts.regular,
    },
    pullQuote: {
      marginTop: HOME_SPACE.md,
      paddingLeft: HOME_SPACE.md,
      borderLeftWidth: 2,
      borderLeftColor: KANKREG_PALETTE.gold,
      maxWidth: 580,
    },
    pullQuoteDark: {
      borderLeftColor: ALCHEMY.goldBright,
    },
    pullQuoteGlyph: {
      fontFamily: FONT_HEADING,
      fontSize: 36,
      lineHeight: 32,
      marginBottom: -4,
    },
    pullQuoteText: {
      fontFamily: FONT_HEADING,
      fontSize: 20,
      lineHeight: 30,
      fontStyle: "italic",
    },
    pullQuoteLine: { width: "100%", opacity: 0.5 },
    processWrap: {
      marginTop: HOME_SPACE.md,
      gap: HOME_SPACE.sm,
      maxWidth: 640,
    },
    processTitle: {
      fontFamily: fonts.bold,
      fontSize: HOME_TYPE.eyebrow,
      letterSpacing: 1,
      textTransform: "uppercase",
    },
    processGrid: { gap: 10 },
    processGridDesktop: {
      flexDirection: "row",
      flexWrap: "wrap",
    },
    processCard: {
      flex: 1,
      minWidth: 180,
      padding: 14,
      borderRadius: radius.lg,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: KANKREG_PALETTE.line,
      backgroundColor: isDark ? "rgba(255,255,255,0.03)" : KANKREG_PALETTE.card,
      gap: 6,
    },
    processCardDark: {
      borderColor: c.border,
    },
    processBadge: {
      alignSelf: "flex-start",
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: radius.pill,
      backgroundColor: "rgba(42, 117, 89, 0.14)",
    },
    processBadgeText: {
      fontFamily: fonts.bold,
      fontSize: 10,
      letterSpacing: 0.8,
      color: KANKREG_PALETTE.goldDeep,
    },
    processCardText: {
      fontFamily: fonts.medium,
      fontSize: 14,
      lineHeight: 21,
    },
    processCardMeta: {
      fontFamily: fonts.regular,
      fontSize: 11,
    },
    lifestyleWrap: {
      marginTop: HOME_SPACE.lg,
      borderRadius: radius.xl,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: KANKREG_PALETTE.line,
    },
    lifestyleImage: {
      width: "100%",
      height: 220,
      maxHeight: 220,
      backgroundColor: isDark ? c.surfaceMuted : ALCHEMY.creamAlt,
    },
    usageWrap: {
      marginTop: HOME_SPACE.lg,
      gap: HOME_SPACE.sm,
    },
    usageEyebrow: {
      fontFamily: fonts.bold,
      fontSize: HOME_TYPE.eyebrow,
      letterSpacing: 1,
      textTransform: "uppercase",
    },
    usageGrid: { gap: 12 },
    usageGridDesktop: {
      flexDirection: "row",
      flexWrap: "wrap",
    },
    usageCard: {
      flex: 1,
      minWidth: 200,
      padding: 16,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: KANKREG_PALETTE.line,
      backgroundColor: isDark ? "rgba(255,255,255,0.03)" : "#FFFFFF",
      gap: 6,
    },
    usageCardDark: {
      borderColor: c.border,
    },
    usageIcon: {
      width: 36,
      height: 36,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "rgba(31,77,54,0.08)",
    },
    usageTitle: {
      fontFamily: FONT_HEADING,
      fontSize: 16,
      fontWeight: "600",
    },
    usageBody: {
      fontFamily: fonts.regular,
      fontSize: 13,
      lineHeight: 20,
    },
    sectionBlock: {
      marginTop: spacing.xl,
      width: "100%",
    },
    reviewsPanel: {
      borderTopWidth: 1,
      borderTopColor: isDark ? c.border : KANKREG_PALETTE.line,
      paddingTop: 36,
      paddingBottom: 8,
    },
    reviewsPanelDark: {},
    revTop: {
      flexDirection: "row",
      alignItems: "center",
      gap: 26,
      flexWrap: "wrap",
      marginTop: 8,
      marginBottom: 8,
    },
    revBig: {
      fontFamily: FONT_PRICE,
      fontWeight: "700",
      fontSize: 52,
      lineHeight: 52,
    },
    revTopMeta: {
      fontSize: 14,
      marginTop: 6,
      fontFamily: fonts.regular,
    },
    bannerWrap: { marginBottom: spacing.sm },
    revCards: { gap: 16, marginTop: 24, marginBottom: spacing.md },
    revCardsDesktop: {
      flexDirection: "row",
      flexWrap: "wrap",
    },
    revCard: {
      flex: 1,
      minWidth: 220,
      padding: 18,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: "#F0E8D7",
      backgroundColor: isDark ? "rgba(255,255,255,0.03)" : "#FFFFFF",
      gap: 6,
    },
    revCardDark: {
      borderColor: c.border,
    },
    revQuote: {
      fontSize: 14,
      lineHeight: 22,
      fontFamily: fonts.regular,
      marginTop: 6,
    },
    revWho: {
      fontSize: 12.5,
      fontFamily: fonts.semibold,
      marginTop: 4,
    },
    composer: {
      borderRadius: radius.lg,
      padding: spacing.md,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: isDark ? c.border : KANKREG_PALETTE.line,
      backgroundColor: isDark ? c.surface : "#fff",
      gap: spacing.sm,
    },
    starPick: {
      flexDirection: "row",
      gap: 8,
      marginBottom: spacing.xs,
    },
    reviewSubmit: { alignSelf: "flex-end" },
  });
}
