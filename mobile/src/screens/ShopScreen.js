import StorePagePanel from "../components/kankreg/StorePagePanel.web";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { RefreshControl } from "react-native";
import CustomerScreenShell from "../components/CustomerScreenShell";
import BottomNavBar from "../components/BottomNavBar";
import ShopProductGrid from "../components/shop/ShopProductGrid.web";
import { getWebHeaderHeight } from "../theme/web";
import { SHOP_SCREEN_UI, SHOP_PRICE_PRESETS, shopRatingLabelFromValue } from "../content/shopPageContent";
import KankregScrollPage from "../components/kankreg/KankregScrollPage";
import PremiumErrorBanner from "../components/ui/PremiumErrorBanner";
import PremiumEmptyState from "../components/ui/PremiumEmptyState";
import { useTheme } from "../context/ThemeContext";
import { getProducts } from "../services/productService";
import { useKankregLayout } from "../theme/kankregBreakpoints";
import { getShopCatalogProducts } from "../utils/productAvailability";
import { ShopCatalogSkeleton } from "../components/loading";
import SectionReveal from "../components/motion/SectionReveal";
import {
  getShopPackResults,
  getProductRating,
  formatPriceRangeLabel,
  getCatalogPriceBounds,
  getProductCategoryLabels,
} from "../utils/shopFilters";
import WebShopToolbar from "../components/shop/WebShopToolbar";

const SHOP_PILLS = SHOP_SCREEN_UI.collectionPills;
const PRICE_OPTIONS = [
  ...SHOP_PRICE_PRESETS.slice(0, 1),
  { id: "under-250", label: "Under ₹250", min: 0, max: 249 },
  { id: "250-499", label: "₹250 – 499", min: 250, max: 499 },
  { id: "500-999", label: "₹500 – 999", min: 500, max: 999 },
  ...SHOP_PRICE_PRESETS.slice(1),
];

function buildActiveFilterChips({ categories, minRating, minPrice, maxPrice }) {
  const chips = categories.map((cat) => ({ key: "cat:" + cat, label: cat }));
  if (minRating >= 3) chips.push({ key: "rating", label: shopRatingLabelFromValue(minRating) });
  if (minPrice != null || maxPrice != null) {
    const preset = PRICE_OPTIONS.find((opt) => opt.min === minPrice && opt.max === maxPrice);
    chips.push({ key: "price", label: preset?.label || formatPriceRangeLabel(minPrice, maxPrice) });
  }
  return chips;
}

export default function ShopScreen({ navigation, route }) {
  const { colors: c, isDark } = useTheme();
  const [products, setProducts] = useState([]);
  const [loadFailed, setLoadFailed] = useState(false);
  const requestId = useRef(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [categories, setCategories] = useState(() => {
    const seed = route.params?.category;
    return seed ? [String(seed)] : [];
  });
  const [minRating, setMinRating] = useState(0);
  const [minPrice, setMinPrice] = useState(null);
  const [maxPrice, setMaxPrice] = useState(null);
  const [pill, setPill] = useState(() =>
    SHOP_PILLS.includes(route.params?.pill) ? route.params.pill : "All"
  );
  const [sortKey, setSortKey] = useState("featured");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState(() => String(route.params?.q || "").trim());
  const searchInputRef = useRef(null);
  const localRouteUpdate = useRef(null);

  const { width } = useKankregLayout();

  const load = useCallback(async (pull = false) => {
    const request = ++requestId.current;
    if (pull) {
      setRefreshing(true);
    }
    setLoadFailed(false);
    try {
      const list = await getProducts({ force: pull });
      if (request === requestId.current) setProducts(getShopCatalogProducts(list));
    } catch {
      if (request === requestId.current) setLoadFailed(true);
    } finally {
      if (request === requestId.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
      return () => { requestId.current += 1; };
    }, [load])
  );

  // A menu destination replaces the whole selection, including locally typed filters.
  // The header's focus request and its acknowledgement must leave that selection intact.
  useEffect(() => {
    const params = route.params || {};
    const local = localRouteUpdate.current;
    localRouteUpdate.current = null;
    if (local && Object.keys(local).every((key) => local[key] === params[key])) return;
    if (Object.hasOwn(params, "focusSearch")) return;
    setPill(SHOP_PILLS.includes(params.pill) ? params.pill : "All");
    setCategories(params.category ? [String(params.category)] : []);
    setSearchQuery(String(params.q || "").trim());
    setMinRating(0);
    setMinPrice(null);
    setMaxPrice(null);
    setSortKey("featured");
    setFiltersOpen(false);
    const toolbar = searchInputRef.current?.closest?.(".zshop");
    if (toolbar && toolbar.getBoundingClientRect().top < 0) {
      toolbar.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }, [route.params]);

  useEffect(() => {
    if (!route.params?.focusSearch) return undefined;
    const timer = setTimeout(() => {
      searchInputRef.current?.focus?.();
      searchInputRef.current?.scrollIntoView?.({ block: "center" });
      navigation.setParams({ focusSearch: undefined });
    }, 150);
    return () => clearTimeout(timer);
  }, [route.params?.focusSearch, navigation]);

  // Keep shareable category/search links current without resetting local sorting or price filters.
  const reflectSelection = (nextPill, nextCategories, query) => {
    const params = {
      pill: nextPill === "All" ? undefined : nextPill,
      category: nextCategories.length === 1 ? nextCategories[0] : undefined,
      q: query.trim() || undefined,
    };
    if (Object.keys(params).every((key) => route.params?.[key] === params[key])) return;
    localRouteUpdate.current = params;
    navigation.setParams(params);
  };

  const toggleCategory = (label) => {
    const next = categories.includes(label) ? categories.filter((cat) => cat !== label) : [...categories, label];
    setPill("All");
    setCategories(next);
    reflectSelection("All", next, searchQuery);
  };

  const clearAllFilters = () => {
    setPill("All");
    setCategories([]);
    setMinRating(0);
    setMinPrice(null);
    setMaxPrice(null);
    setSortKey("featured");
    setSearchQuery("");
    reflectSelection("All", [], "");
  };

  const handlePriceChange = ({ min, max }) => {
    setMinPrice(min);
    setMaxPrice(max);
  };

  const handlePillSelect = (next) => {
    setPill(next);
    setCategories([]);
    reflectSelection(next, [], searchQuery);
  };

  const handleRemoveFilterChip = (key) => {
    if (key.startsWith("cat:")) toggleCategory(key.slice(4));
    else if (key === "rating") setMinRating(0);
    else if (key === "price") {
      setMinPrice(null);
      setMaxPrice(null);
    }
  };

  const categoryOptions = useMemo(() => {
    const labels = products.flatMap((p) => getProductCategoryLabels(p));
    return [...new Set(labels)].sort((a, b) => a.localeCompare(b));
  }, [products]);

  const priceBounds = useMemo(() => getCatalogPriceBounds(products), [products]);

  const filterState = useMemo(
    () => ({ pill, categories, minRating, minPrice, maxPrice, sortKey, searchQuery }),
    [pill, categories, minRating, minPrice, maxPrice, sortKey, searchQuery]
  );

  const filtered = useMemo(
    () => getShopPackResults(products, filterState),
    [products, filterState]
  );

  const hasRatings = products.some((product) => getProductRating(product) > 0);
  const activeFilterChips = useMemo(() => buildActiveFilterChips(filterState), [filterState]);

  return (
    <CustomerScreenShell style={{ flex: 1 }}>
      <KankregScrollPage
        scrollVariant="page"
        contentContainerStyle={{ paddingTop: getWebHeaderHeight(width) + 1, paddingHorizontal: 0, gap: 0 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={c.primary} />
        }
      >
        <div className="zmarket" data-dark={isDark}>
          <WebShopToolbar
            demo={products.some((item) => item.isLocalDemo)} count={filtered.length} loading={loading} inputRef={searchInputRef}
            search={searchQuery} pill={pill} onChoose={handlePillSelect}
            onSearch={(value) => {
              setSearchQuery(value);
              reflectSelection(pill, categories, value);
            }}
            sort={sortKey} onSort={setSortKey} expanded={filtersOpen}
            onToggle={() => setFiltersOpen((open) => !open)} filters={activeFilterChips}
            onRemove={handleRemoveFilterChip} onClear={clearAllFilters}
          >
            {filtersOpen && (
              <div className="zshop-filter">
                {categoryOptions.length > 1 && (
                  <fieldset>
                    <legend>Categories</legend>
                    {categoryOptions.map((label) => (
                      <button type="button" key={label} aria-pressed={categories.includes(label)}
                        onClick={() => toggleCategory(label)}>{label}</button>
                    ))}
                  </fieldset>
                )}
                <fieldset>
                  <legend>Price per pack</legend>
                  {PRICE_OPTIONS.filter(({ min, max }) => (min == null || min <= priceBounds.max)
                    && (max == null || max >= priceBounds.min)).map((option) => (
                    <button type="button" key={option.id} aria-pressed={minPrice === option.min && maxPrice === option.max}
                      onClick={() => handlePriceChange(option)}>{option.label}</button>
                  ))}
                </fieldset>
                {(hasRatings || minRating > 0) && (
                  <fieldset>
                    <legend>Customer rating</legend>
                    {SHOP_SCREEN_UI.ratingOptions.map(({ min, label }) => (
                      <button type="button" key={label} aria-pressed={minRating === min}
                        onClick={() => setMinRating(min)}>{label}</button>
                    ))}
                  </fieldset>
                )}
                <button type="button" className="zshop-done" onClick={() => setFiltersOpen(false)}>
                  {filtered.length ? "Show " + filtered.length + (filtered.length === 1 ? " product" : " products") : "Close filters"}
                </button>
              </div>
            )}
          </WebShopToolbar>
          <div className="zshop-width">
            {loadFailed ? (
              <PremiumErrorBanner
                message={products.length ? "Couldn’t refresh products. Showing the last available list." : "Couldn’t load products. Check your connection and try again."}
                actionLabel="Retry"
                onActionPress={() => load(true)}
              />
            ) : null}
            {loading || (refreshing && !products.length) ? (
              <ShopCatalogSkeleton count={8} />
            ) : !products.length ? (
              loadFailed ? null : (
                <StorePagePanel kind="shop" navigation={navigation} heading="h2"
                  icon="leaf-outline" label="Zeevan pantry"
                  title="No products available yet"
                  description="We’ll show the latest products here as soon as they’re available."
                  actions={[{ text: "Refresh shop", onPress: () => load(true) }, { name: "About", text: "Our story" }]}
                />
              )
            ) : filtered.length === 0 ? (
              <SectionReveal index={3} preset="fade-in" immediate>
                <PremiumEmptyState
                  compact
                  iconName="search-outline"
                  title={SHOP_SCREEN_UI.emptyMatchesTitle}
                  description="Try a different search or clear your filters."
                  ctaLabel={SHOP_SCREEN_UI.viewAllCta}
                  onCtaPress={clearAllFilters}
                />
              </SectionReveal>
            ) : (
              <ShopProductGrid results={filtered} navigation={navigation} sortKey={sortKey} />
            )}
          </div>
        </div>
      </KankregScrollPage>
      <BottomNavBar />
    </CustomerScreenShell>
  );
}
