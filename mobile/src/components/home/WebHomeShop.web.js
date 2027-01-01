import React, { useEffect, useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { SUPPORT_SCREEN } from "../../content/appContent";
import { useTheme } from "../../context/ThemeContext";
import { fetchHelpFaqs } from "../../services/userService";
import { HOME_PAGE_SIZE as PAGE_SIZE, homeQuestions, homeShelf } from "../../utils/homeStorefront";
import { StoreLink } from "../kankreg/StoreLink";
import ShopProductGrid from "../shop/ShopProductGrid.web";
import "./homeShopStyles.web";

export function HomeShop({ products, navigation, title, compact, allowFilters, index }) {
  const id = index ? "home-shelf-" + index : "home-bestsellers";
  const gridId = index ? "home-catalog-" + index : "home-catalog";
  const { isDark } = useTheme();
  const [line, setLine] = useState(null);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const { lines, active, results } = useMemo(
    () => homeShelf(products, line, allowFilters), [products, line, allowFilters]
  );
  const demo = products.some((p) => p.isLocalDemo);
  const remaining = results.length - limit;
  const params = active ? { pill: active.shopPill } : {};
  const select = (key) => {
    setLine(key);
    setLimit(PAGE_SIZE);
  };

  return (
    <section id={id} className="z-home-shop" data-dark={isDark} data-compact={compact}
      aria-labelledby={id + "-title"}>
      <header className="zv-pantry-head">
        <div>
          <h2 id={id + "-title"}>{title}</h2>
          {demo && <p>Local demo · Sample prices</p>}
        </div>
        <StoreLink href={active ? "/shop?pill=" + encodeURIComponent(active.shopPill) : "/shop"}
          onNavigate={() => navigation.navigate("Shop", params)}>
          View all <Ionicons name="arrow-forward" size={17} color="currentColor" />
        </StoreLink>
      </header>
      {lines.length > 0 && (
        <div className="z-home-filters" role="group" aria-label="Filter featured products">
          <button type="button" aria-pressed={!active} onClick={() => select(null)}>All</button>
          {lines.map(({ key, shopPill }) => (
            <button type="button" key={key} aria-pressed={active?.key === key}
              onClick={() => select(key)}>{shopPill}</button>
          ))}
        </div>
      )}
      <div id={gridId}>
        <ShopProductGrid showUnitPrice results={results.slice(0, limit)} navigation={navigation} />
      </div>
      {remaining > 0 && (
        <button type="button" className="z-home-more" onClick={() => setLimit(limit + PAGE_SIZE)}
          aria-controls={gridId}>
          Show {Math.min(remaining, PAGE_SIZE)} more <Ionicons name="add" size={17} color="currentColor" />
        </button>
      )}
    </section>
  );
}

export function HomeHelp({ navigation }) {
  const { isDark } = useTheme();
  const [questions, setQuestions] = useState(SUPPORT_SCREEN.faqs);
  useEffect(() => {
    let cancelled = false;
    fetchHelpFaqs().then((data) => {
      if (!cancelled) setQuestions(homeQuestions(data, SUPPORT_SCREEN.faqs));
    }).catch(() => {}); // Keep the same offline questions as the Support screen.
    return () => { cancelled = true; };
  }, []);

  if (!questions.length) return null;
  return (
    <section className="z-home-help" data-dark={isDark} aria-labelledby="z-help-title">
      <div>
        <header>
          <h2 id="z-help-title">{SUPPORT_SCREEN.faqTitle}</h2>
          <StoreLink href="/support" onNavigate={() => navigation.navigate("Support")}>
            Get help <Ionicons name="arrow-forward" size={17} color="currentColor" />
          </StoreLink>
        </header>
        <div>
          {questions.map(({ q, a }) => (
            <details key={q} name="home-questions">
              <summary>{q}<span aria-hidden="true" /></summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
