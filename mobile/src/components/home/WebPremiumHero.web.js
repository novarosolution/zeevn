import React, { useEffect, useMemo, useRef, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useIsFocused } from "@react-navigation/native";
import { HOME_SCREEN_UI, HOME_TRUST_STRIP } from "../../content/appContent";
import { WEB_HOME_PREMIUM } from "../../content/webHomeContent";
import { resolveWebHomeHeroSlides } from "../../utils/homeHeroSlides";
import { getShopNavParamsForLabel } from "../../utils/homeCategories";
import { toImageSrc } from "./compareWebDom";
import { useKankregLayout } from "../../theme/kankregBreakpoints";
import useReducedMotion from "../../hooks/useReducedMotion";
import { StoreLink } from "../kankreg/StoreLink";
import { films } from "../../content/storeMedia";
import { FilmButton } from "./StoreFilms";
import { HOME_RECIPES } from "../../content/homeRecipes";
import { getProductLineByKey } from "../../content/zeevanCatalogContent";
import { RecipeButton } from "./WebKitchen";
import { AssuranceMark, Sprig } from "./PantryMarks.web";
import "./pantryStyles.web";

const SLIDE_MS = 7500;
const EMPTY_SLIDES = [];
const copy = WEB_HOME_PREMIUM.hero;

function slideParams(slide) {
  if (slide.shopPill) return getShopNavParamsForLabel(slide.shopPill);
  // Older admin slides carry only an ID and a title.
  const label = String(slide.id).match(/ghee|masala|honey|oil|tel/i)?.[0];
  return label ? getShopNavParamsForLabel(label) : undefined;
}

function CollectionTitle({ collection, title }) {
  if (!collection) return title || copy.eyebrowFallback;
  return (
    <>
      {collection.title[0]}{" "}
      <em>
        {collection.title[1]}
        <svg className="zv-brush" aria-hidden="true" viewBox="0 0 260 15" preserveAspectRatio="none">
          <path d="M2 12Q105 -3 255 7Q113 2 2 14Z" />
          <path d="M65 12Q171 3 259 10Q164 6 65 12Z" />
        </svg>
      </em>
    </>
  );
}

export default function WebPremiumHero({ navigation, heroSlides = EMPTY_SLIDES, showKitchen, products }) {
  const { width } = useKankregLayout();
  const phone = width < 680;
  const focused = useIsFocused();
  const reduced = useReducedMotion();
  const [stopped, setStopped] = useState(false);
  const [hover, setHover] = useState(false);
  const [offscreen, setOffscreen] = useState(false);
  const [frame, setFrame] = useState({ index: 0, previous: null });
  const [requested, setRequested] = useState(0);
  const stage = useRef(null);
  const touch = useRef(null);
  const slides = useMemo(() => resolveWebHomeHeroSlides({
    heroSlides,
    isMobileWeb: phone,
  }).map((slide) => ({
    ...slide,
    src: toImageSrc(slide.url, { width: phone ? 900 : 1920 }),
  })).filter((slide) => slide.src), [heroSlides, phone]);
  const count = slides.length;
  const currentIndex = frame.index < count ? frame.index : 0;
  const slide = slides[currentIndex];
  const target = slides[requested] ? requested : 0;
  const loading = target !== currentIndex;
  const paused = stopped || hover || reduced || offscreen || !focused;

  useEffect(() => {
    if (!stage.current || typeof IntersectionObserver === "undefined") return undefined;
    const observer = new IntersectionObserver(([entry]) => setOffscreen(!entry.isIntersecting));
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, [count]);

  useEffect(() => {
    if (paused || loading || count < 2) return undefined;
    const timer = setTimeout(() => setRequested((currentIndex + 1) % count), SLIDE_MS);
    return () => clearTimeout(timer);
  }, [currentIndex, count, paused, loading]);

  if (!slide) return null;

  const choose = (step) => {
    setStopped(true);
    setRequested((target + step + count) % count);
  };
  const params = slideParams(slide);
  const collection = slide.shopPill && copy.collections[slide.id];
  const recipe = showKitchen && collection &&
    HOME_RECIPES.find(({ line }) => getProductLineByKey(line)?.shopPill === params?.pill);
  // Keep copy and destination paired with the visible photo on slow connections.
  const backdrop = loading ? slide : slides[frame.previous];
  const incoming = slides[target];

  return (
    <section className="zv-hero" aria-label="Featured collections">
      <div ref={stage} className="zv-stage" data-custom={!collection}
        onPointerEnter={(event) => { if (event.pointerType === "mouse") setHover(true); }}
        onPointerLeave={() => setHover(false)}
        onPointerDown={() => setStopped(true)}
        onFocus={() => setStopped(true)}
        onKeyDown={(event) => {
          if (!event.currentTarget.contains(event.target) || event.altKey || event.ctrlKey || event.metaKey || count < 2) return;
          if (event.key === "ArrowLeft") choose(-1);
          if (event.key === "ArrowRight") choose(1);
        }}
        onTouchStart={(event) => { touch.current = event.currentTarget.contains(event.target) && event.touches.length === 1 ? event.touches[0] : null; }}
        onTouchCancel={() => { touch.current = null; }}
        onTouchEnd={(event) => {
          if (!touch.current || count < 2) return;
          const dx = event.changedTouches[0].clientX - touch.current.clientX;
          const dy = event.changedTouches[0].clientY - touch.current.clientY;
          touch.current = null;
          if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.5)) choose(dx < 0 ? 1 : -1);
        }}
      >
        <div className="zv-stage-art">
          {backdrop && (loading || !reduced) && (
            <img className="zv-stage-photo" src={backdrop.src} alt="" draggable={false} />
          )}
          <img className="zv-stage-photo" key={`${target}-${incoming.src}`}
            src={incoming.src} alt="" fetchPriority="high" decoding="async" draggable={false}
            data-loading={loading} data-transition={!loading && !!backdrop}
            onLoad={() => {
              if (loading) setFrame({ index: target, previous: currentIndex });
            }}
            onError={() => {
              setRequested(0);
              setFrame({ index: 0, previous: null });
            }}
          />
        </div>
        <div className="zv-stage-inner">
          <div className="zv-stage-copy" aria-live={paused ? "polite" : "off"} aria-atomic="true">
            <div key={slide.id} className="zv-stage-text">
              <div className="zv-stage-kicker">
                <Sprig />{collection?.badge || slide.badge || "Zeevan pantry"}<Sprig />
              </div>
              <h1><CollectionTitle collection={collection} title={slide.title} /></h1>
              <p>{collection?.subtitle || slide.subtitle || HOME_SCREEN_UI.web.atelierSupport}</p>
            </div>
            <div className="zv-stage-links">
              <StoreLink href={params?.pill ? `/shop?pill=${encodeURIComponent(params.pill)}` : "/shop"}
                onNavigate={() => navigation.navigate("Shop", params || {})} className="zv-shop-cta">
                <span key={slide.id}>{collection?.cta || slide.cta || "Shop now"}</span>
                <Ionicons name="arrow-forward" size={19} color="currentColor" />
              </StoreLink>
              <FilmButton film={films.farm} variant="link" />
            </div>
          </div>
        </div>
        {recipe && <RecipeButton recipe={recipe} products={products} navigation={navigation} variant="hero" />}
      </div>
      {HOME_SCREEN_UI.web.showHeroTrustChips !== false && (
        <div className="zv-assurances">
          <ul>
            {HOME_TRUST_STRIP.map((item) => (
              <li key={item.key}><AssuranceMark name={item.key} />{item.label}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
