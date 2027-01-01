import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { Platform, RefreshControl, StyleSheet, Text, View } from "react-native";
import CustomerScreenShell from "../components/CustomerScreenShell";
import BottomNavBar from "../components/BottomNavBar";
import KankregScrollPage from "../components/kankreg/KankregScrollPage";
import {
  HomeFeaturedEditorial,
  HomeMarqueeTicker,
} from "../components/home/HomeKankregSections";
import WebPremiumHero from "../components/home/WebPremiumHero";
import { StoreFilms } from "../components/home/StoreFilms";
import WebHomeIntroBand from "../components/home/WebHomeIntroBand";
import WebHomePromiseBand from "../components/home/WebHomePromiseBand";
import {
  WebTimelineSection,
  WebProcessSection,
  WebAboutSection,
  WebCommunitySection,
} from "../components/home/homeWebSections";
import WebNativeIngredientsSection from "../components/home/WebNativeIngredientsSection";
import WebDiwaliBridgeSection from "../components/home/WebDiwaliBridgeSection";
import WebDiwaliAnnounceBar from "../components/home/WebDiwaliAnnounceBar";
import WebDiwaliDivider from "../components/home/WebDiwaliDivider";
import WebQualityAssuranceSection from "../components/home/WebQualityAssuranceSection";
import WebWhyChooseSection from "../components/home/WebWhyChooseSection";
import { HomeShop, HomeHelp } from "../components/home/WebHomeShop";
import WebKitchen from "../components/home/WebKitchen";
import DeferredMount from "../components/ui/DeferredMount";
import {
  normalizeAboutSection,
  normalizeCommunitySection,
  resolveProcessDisplay,
} from "../utils/homeViewMedia";
import { buildProcessSectionDefaults } from "../content/processHomeContent";
import HomeStatsStrip from "../components/home/HomeStatsStrip";
import HomeTestimonials from "../components/home/HomeTestimonials";
import { ScrollFadeUp } from "../components/home/editorial";
import { webHomeGutter } from "../theme/webPremium";
import { KankregPageWrap } from "../components/kankreg/KankregPageWrap";
import KankregTrustStrip from "../components/kankreg/KankregTrustStrip";
import PremiumErrorBanner from "../components/ui/PremiumErrorBanner";
import { useKankregLayout } from "../theme/kankregBreakpoints";
import { KANKREG_CHROME } from "../theme/kankregWeb";
import { HOME_SPACE } from "../theme/homeEditorial";
import { useTheme } from "../context/ThemeContext";
import { DEFAULT_HOME_VIEW_CONFIG, getHomeViewConfig, getProducts, hydrateCatalogFromDisk } from "../services/productService";
import { getHomeCatalogProducts, getShopCatalogProducts } from "../utils/productAvailability";
import { homeGroups, homeReviews } from "../utils/homeStorefront";
import { HOME_SCREEN_UI, HOME_TESTIMONIALS } from "../content/appContent";
import { deferAfterFirstPaint } from "../utils/deferAfterFirstPaint";
import { createQuoteBlockStyles } from "../theme/screenThemes";
import { StoreHome, StoreHomeSkeleton } from "../components/store/entry";
import SkeletonBlock from "../components/ui/SkeletonBlock";
import { useAuth } from "../context/AuthContext";
import { fetchMyNotifications } from "../services/userService";
import { spacing } from "../theme/tokens";
import { useDeliveryLocation } from "../hooks/useDeliveryLocation";
import { getWebHeaderHeight } from "../theme/web";

function useRedirectToFindLocationWhenNeeded(navigation, isAuthenticated) {
  const { bootstrapped, needsFindScreen } = useDeliveryLocation();

  useFocusEffect(
    useCallback(() => {
      if (Platform.OS === "web" || !bootstrapped || !isAuthenticated || !needsFindScreen) {
        return undefined;
      }
      const task = setTimeout(() => {
        navigation.reset({
          index: 0,
          routes: [{ name: "FindLocation" }],
        });
      }, 0);
      return () => clearTimeout(task);
    }, [bootstrapped, isAuthenticated, needsFindScreen, navigation])
  );
}

const styles = StyleSheet.create({
  webHomeScroll: Platform.select({
    web: {
      paddingHorizontal: 0,
      gap: 0,
      overflow: "visible",
      width: "100%",
      maxWidth: "100%",
      alignSelf: "stretch",
    },
    default: {},
  }),
  webHomeScrollClipX: Platform.select({
    web: { overflowX: "clip", width: "100%", maxWidth: "100%" },
    default: {},
  }),
  webHomeBodyMobile: {
    width: "100%",
    maxWidth: "100%",
    alignSelf: "stretch",
  },
  webHomeBody: {
    width: "100%",
    maxWidth: 1360,
    alignSelf: "center",
    paddingBottom: HOME_SPACE.md,
  },
});

function HomeQuote({ isDark }) {
  const { isXs } = useKankregLayout();
  const quoteStyles = createQuoteBlockStyles(isDark);
  return (
    <View style={[quoteStyles.wrap, isXs && quoteStyles.wrapXs]}>
      <Text style={quoteStyles.mark} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        “
      </Text>
      <View style={quoteStyles.block}>
        <Text style={[quoteStyles.text, isXs && quoteStyles.textXs]}>{HOME_SCREEN_UI.quote.text}</Text>
        <Text style={quoteStyles.who}>{HOME_SCREEN_UI.quote.attribution}</Text>
      </View>
    </View>
  );
}

export default function KankregHomeScreen({ navigation }) {
  const { colors: c, isDark } = useTheme();
  const { width, catalogCardCompact: layoutCompact, isMobileWeb } = useKankregLayout();
  const { isAuthenticated, token } = useAuth();
  const [products, setProducts] = useState([]);
  const [hasUnreadNotifications, setHasUnreadNotifications] = useState(false);
  const [homeView, setHomeView] = useState(DEFAULT_HOME_VIEW_CONFIG);
  const [loading, setLoading] = useState(true);
  const [configError, setConfigError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const requestId = useRef(0);
  const skipWebFocusRefreshRef = useRef(Platform.OS === "web");
  useRedirectToFindLocationWhenNeeded(navigation, isAuthenticated);

  const load = useCallback(async (pull = false) => {
    const request = ++requestId.current;
    if (pull) setRefreshing(true);
    else setLoading(true);
    setConfigError("");
    // Keep the default photography visible and let the catalog render even
    // if the admin layout request is still pending.
    const layout = getHomeViewConfig({ force: pull }).then((config) => {
      if (request === requestId.current && config) setHomeView(config);
    }).catch(() => {});
    try {
      const list = await getProducts({ force: pull });
      if (Platform.OS !== "web") await layout;
      if (request === requestId.current) setProducts(list);
    } catch {
      if (request === requestId.current) {
        setConfigError("Couldn’t load products. Check your connection and try again.");
      }
    } finally {
      if (request === requestId.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const cached = await hydrateCatalogFromDisk();
      if (cancelled) return;
      if (cached?.products?.length) {
        setProducts(cached.products);
        setHomeView(cached.homeView || DEFAULT_HOME_VIEW_CONFIG);
      }
      load();
    })();
    return () => {
      cancelled = true;
      requestId.current += 1;
    };
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      if (skipWebFocusRefreshRef.current) {
        skipWebFocusRefreshRef.current = false;
        return undefined;
      }
      let cancelled = false;
      if (Platform.OS === "web") {
        getHomeViewConfig().then((config) => {
          if (!cancelled && config) setHomeView(config);
        }).catch(() => {});
      }
      getProducts({ preferCache: Platform.OS !== "web" })
        .then((list) => {
          if (!cancelled && Array.isArray(list) && (Platform.OS === "web" || list.length)) {
            setProducts(list);
            setConfigError("");
          }
        })
        .catch(() => {});
      return () => {
        cancelled = true;
      };
    }, [])
  );

  useEffect(() => {
    if (!isAuthenticated || !token) {
      setHasUnreadNotifications(false);
      return undefined;
    }
    let cancelled = false;
    const run = () => {
      fetchMyNotifications(token)
        .then((list) => {
          if (cancelled) return;
          const items = Array.isArray(list) ? list : [];
          setHasUnreadNotifications(items.some((n) => !n.isRead && !n.isArchived));
        })
        .catch(() => {
          if (!cancelled) setHasUnreadNotifications(false);
        });
    };
    if (Platform.OS === "web") {
      const cancelDeferred = deferAfterFirstPaint(run, { timeoutMs: 3000 });
      return () => {
        cancelled = true;
        cancelDeferred();
      };
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, token]);

  const catalogCardCompact =
    homeView?.productCardStyle === "comfortable" ? false : homeView?.productCardStyle === "compact" ? true : layoutCompact;

  const shopCatalog = useMemo(() => getShopCatalogProducts(products), [products]);
  const homeCatalog = useMemo(() => getHomeCatalogProducts(products), [products]);
  const shelves = useMemo(
    () => Platform.OS === "web" && !configError ? homeGroups(homeCatalog, homeView) : [],
    [homeCatalog, homeView, configError]
  );
  const visibleProducts = useMemo(() => shelves.flatMap(group => group.products), [shelves]);
  const demo = visibleProducts[0]?.isLocalDemo === true;
  const reviews = useMemo(
    () => demo ? HOME_TESTIMONIALS.items : homeReviews(visibleProducts),
    [demo, visibleProducts]
  );
  const featuredProduct = visibleProducts[0];
  const showPrime = homeView?.showPrimeSection !== false;
  const categorySectionEnabled = HOME_SCREEN_UI.web?.showCategorySection !== false;
  const showCategories = categorySectionEnabled && homeView?.showProductTypeSections !== false;
  const showHomeExtras = homeView?.showHomeSections !== false;
  const ready = !loading || products.length > 0;
  const processSection = homeView?.processSection ?? DEFAULT_HOME_VIEW_CONFIG.processSection;
  const showProcessSection = useMemo(() => {
    if (!ready || !showHomeExtras) return false;
    return Boolean(
      resolveProcessDisplay(processSection) ??
        resolveProcessDisplay(buildProcessSectionDefaults())
    );
  }, [ready, showHomeExtras, processSection]);

  if (Platform.OS !== "web") {
    if (!ready) return <StoreHomeSkeleton />;
    return (
      <StoreHome
        navigation={navigation}
        products={shopCatalog}
        homeProducts={homeCatalog}
        homeView={homeView}
        refreshing={refreshing}
        onRefresh={() => load(true)}
        error={configError}
        onRetry={() => load()}
        hasUnread={hasUnreadNotifications}
      />
    );
  }

  const webCfg = HOME_SCREEN_UI.web || {};
  const webLean = webCfg.leanHome !== false;
  const showWebHero = webCfg.showWebHero !== false;
  const homeGutter = webHomeGutter(width);
  const showLegacyTrustStrip = showHomeExtras && webCfg.showTrustStrip && ready;
  const aboutSection = homeView?.aboutSection ?? DEFAULT_HOME_VIEW_CONFIG.aboutSection;
  const communitySection =
    homeView?.communitySection ?? DEFAULT_HOME_VIEW_CONFIG.communitySection;
  const showAboutStory =
    !webLean && webCfg.showAboutSection !== false && ready && normalizeAboutSection(aboutSection).enabled;
  const showCommunitySection =
    !webLean &&
    webCfg.showCommunitySection !== false &&
    ready &&
    normalizeCommunitySection(communitySection).enabled;
  const showTimelineSection = !webLean && webCfg.showTimelineSection === true && ready;
  const showWebProcess =
    !webLean && webCfg.showProcessSection !== false && showProcessSection;
  const showNativeIngredients =
    Platform.OS === "web" && webCfg.showNativeIngredients !== false;
  const showDiwaliBridge =
    Platform.OS === "web" && webCfg.showDiwaliBridge !== false;
  const showDiwaliFestive =
    Platform.OS === "web" && webCfg.showDiwaliFestive !== false;
  const showDiwaliAnnounce =
    Platform.OS === "web" && webCfg.showDiwaliAnnounce === true;
  const showQualityAssurance =
    Platform.OS === "web" && webCfg.showQualityAssurance !== false;
  const showWhyChoose = Platform.OS === "web" && webCfg.showWhyChoose !== false;
  const showKitchen = showHomeExtras && webCfg.showKitchen !== false;
  const showPromiseBand = Platform.OS === "web" && webCfg.showPromiseBand !== false;
  /** Phone + desktop share the same content blocks (UI chrome differs). */
  const showReviews = webCfg.showTestimonials !== false && reviews.length > 0;
  const showBottomBlock =
    ready && showHomeExtras &&
    (showAboutStory ||
      showCommunitySection ||
      webCfg.showMarquee ||
      webCfg.showBrandQuote ||
      showReviews ||
      webCfg.showFeaturedEditorial ||
      webCfg.showStatsStrip);
  const webCreamShell =
    Platform.OS === "web" && !isDark ? { backgroundColor: KANKREG_CHROME.cream } : null;

  return (
    <CustomerScreenShell
      style={[{ flex: 1 }, webCreamShell]}
      topAccent={!showWebHero && !showDiwaliBridge}
    >
      <KankregScrollPage
        scrollVariant="page"
        showCertifications={webCfg.showHomeCertifications === true}
        flushWebGutter={isMobileWeb}
        contentContainerStyle={[styles.webHomeScroll, styles.webHomeScrollClipX, { paddingTop: getWebHeaderHeight(width) }]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={c.primary} />
        }
      >
        {showDiwaliAnnounce ? <WebDiwaliAnnounceBar /> : null}
        {showDiwaliBridge ? <WebDiwaliBridgeSection /> : null}
        {showWebHero ? (
          <WebPremiumHero
            navigation={navigation}
            heroSlides={homeView?.heroSlides}
            showKitchen={showKitchen}
            products={visibleProducts}
          />
        ) : null}

        {webCfg.showIntroBand !== false && showCategories ? (
          <WebHomeIntroBand navigation={navigation} title={homeView?.productTypeTitle} />
        ) : null}

        {showPrime && !ready ? (
          <View style={[styles.webHomeBody, { paddingHorizontal: homeGutter, paddingTop: spacing.lg }]}
            accessibilityRole="progressbar" accessibilityLabel="Loading products">
            <SkeletonBlock width={160} height={30} rounded="md" />
            <View style={{ flexDirection: "row", gap: 14, marginTop: 20 }}>
              {Array.from({ length: isMobileWeb ? 2 : 4 }, (_, i) => (
                <View style={{ flex: 1 }} key={i}>
                  <SkeletonBlock width="100%" height={isMobileWeb ? 185 : 260} rounded="lg" />
                </View>
              ))}
            </View>
          </View>
        ) : null}

        <View
          style={[
            styles.webHomeBody,
            isMobileWeb && styles.webHomeBodyMobile,
            {
              paddingHorizontal: homeGutter,
              paddingTop: HOME_SPACE.xs,
            },
          ]}
        >
          <KankregPageWrap gap={isMobileWeb ? spacing.sm + 2 : 72}>
            {configError && !loading ? (
              <PremiumErrorBanner
                severity="error"
                message={configError}
                actionLabel="Retry"
                onActionPress={() => load()}
              />
            ) : null}

            {showLegacyTrustStrip ? (
              <ScrollFadeUp index={0}>
                <KankregTrustStrip />
              </ScrollFadeUp>
            ) : null}

            {shelves.map((group, index) => (
              <HomeShop key={group.key} index={index} products={group.products} title={group.title}
                compact={catalogCardCompact} navigation={navigation}
                allowFilters={showCategories && webCfg.showLineFocus !== false} />
            ))}
          </KankregPageWrap>
        </View>

        {showKitchen && <WebKitchen navigation={navigation} products={visibleProducts} />}

        {showHomeExtras && (
          <View style={[styles.webHomeBody, { paddingHorizontal: homeGutter }]}>
            <KankregPageWrap gap={isMobileWeb ? spacing.md : 64}>
              <StoreFilms navigation={navigation} isDark={isDark} />
              {showPromiseBand && ready ? <WebHomePromiseBand /> : null}

              {showTimelineSection ? (
                <ScrollFadeUp index={2}>
                  <DeferredMount minHeight={320} rootMargin="320px 0px">
                    <WebTimelineSection />
                  </DeferredMount>
                </ScrollFadeUp>
              ) : null}

              {showWebProcess ? (
                <ScrollFadeUp index={3} immediate>
                  <WebProcessSection processSection={processSection} />
                </ScrollFadeUp>
              ) : null}
            </KankregPageWrap>
          </View>
        )}

        {showHomeExtras && showWhyChoose && ready ? (
          <DeferredMount minHeight={isMobileWeb ? 520 : 580} rootMargin="640px 0px">
            <WebWhyChooseSection />
          </DeferredMount>
        ) : null}
        {showHomeExtras && showNativeIngredients && ready ? <WebNativeIngredientsSection /> : null}
        {showDiwaliFestive ? <WebDiwaliDivider /> : null}
        {showHomeExtras && showQualityAssurance && ready ? (
          <DeferredMount minHeight={340}><WebQualityAssuranceSection /></DeferredMount>
        ) : null}

        {showBottomBlock ? (
          <View
            style={[
              styles.webHomeBody,
              isMobileWeb && styles.webHomeBodyMobile,
              webCreamShell,
              { paddingHorizontal: homeGutter, paddingVertical: isMobileWeb ? 34 : 64 },
            ]}
          >
            <KankregPageWrap gap={isMobileWeb ? spacing.md : 72}>
              {showAboutStory ? (
                <ScrollFadeUp index={4}>
                  <DeferredMount minHeight={400} rootMargin="280px 0px">
                    <WebAboutSection
                      aboutSection={aboutSection}
                      navigation={navigation}
                      variant="editorial"
                    />
                  </DeferredMount>
                </ScrollFadeUp>
              ) : null}

              {showCommunitySection ? (
                <DeferredMount minHeight={280} rootMargin="240px 0px">
                  <WebCommunitySection communitySection={communitySection} />
                </DeferredMount>
              ) : null}

              {webCfg.showStatsStrip ? (
                <ScrollFadeUp index={5}>
                  <HomeStatsStrip c={c} isDark={isDark} />
                </ScrollFadeUp>
              ) : null}
              {webCfg.showMarquee ? (
                <ScrollFadeUp index={6}>
                  <HomeMarqueeTicker />
                </ScrollFadeUp>
              ) : null}
              {webCfg.showFeaturedEditorial && featuredProduct ? (
                <ScrollFadeUp index={7}>
                  <HomeFeaturedEditorial product={featuredProduct} navigation={navigation} />
                </ScrollFadeUp>
              ) : null}
              {showReviews ? (
                <ScrollFadeUp index={8}>
                  <HomeTestimonials c={c} isDark={isDark} items={reviews} demo={demo} />
                </ScrollFadeUp>
              ) : null}
              {webCfg.showBrandQuote ? (
                <ScrollFadeUp index={9} preset="fade-in">
                  <HomeQuote isDark={isDark} />
                </ScrollFadeUp>
              ) : null}
            </KankregPageWrap>
          </View>
        ) : null}
        {showHomeExtras && webCfg.showHomeHelp !== false && (
          <DeferredMount minHeight={290} rootMargin="680px 0px">
            <HomeHelp navigation={navigation} />
          </DeferredMount>
        )}
      </KankregScrollPage>
      <BottomNavBar />
    </CustomerScreenShell>
  );
}
