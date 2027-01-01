import React, { useEffect, useRef } from "react";
import { Ionicons } from "@expo/vector-icons";
import { StoreLink } from "../kankreg/StoreLink";
import ProductGallery from "./ProductGallery";
import { formatINR, formatINRWhole } from "../../utils/currency";
import { getMaxOrderQuantity } from "../../utils/productAvailability";
import { resolveProductLineKey } from "../../content/productPackagingImages";
import { getProductLineByKey } from "../../content/zeevanCatalogContent";
import "./productOverviewStyles";

const priceText = (n) => Number.isInteger(n) ? formatINRWhole(n) : formatINR(n);

export default function WebProductOverview(props) {
  const { product, navigation, pageContent, isDark, variants, selectedVariantLabel, onSelectVariant,
    displayPrice, showMrp, mrp, offPct, liveRatingAvg, reviewCountDisplay, isOutOfStock,
    soldTag, isComingSoon, comingSoonNote, quantity, onAddToCart, onRemoveFromCart, onBuyNow } = props;
  const actions = useRef(null);
  const { onActionsVisible } = props;
  // Hide the floating phone bar whenever the inline controls are in view.
  useEffect(() => {
    if (!actions.current || !onActionsVisible || typeof IntersectionObserver === "undefined") return undefined;
    const observer = new IntersectionObserver(([entry]) => onActionsVisible(entry.intersectionRatio >= 0.8),
      { threshold: 0.8, rootMargin: "-64px 0px 0px" });
    observer.observe(actions.current);
    return () => { observer.disconnect(); onActionsVisible(false); };
  }, [product.id, isOutOfStock, isComingSoon, onActionsVisible]);

  const line = getProductLineByKey(resolveProductLineKey(product));
  const available = !isOutOfStock && !isComingSoon;
  const status = isComingSoon ? "Coming soon" : isOutOfStock ? soldTag || "Out of stock"
    : product.isLocalDemo ? "Local demo" : "In stock";
  const details = product.highlights?.length ? product.highlights : [];
  const pack = selectedVariantLabel || product.unit;
  const specs = pageContent.showSpecs ? pageContent.specs : [];
  return (
    <section aria-labelledby="zpd-title" className="zpd" data-dark={isDark}>
      <nav aria-label="Breadcrumb">
        <StoreLink href="/" onNavigate={() => navigation.navigate("Home")}>Home</StoreLink>
        <span aria-hidden="true">/</span>
        <StoreLink href="/shop" onNavigate={() => navigation.navigate("Shop", {})}>Shop</StoreLink>
        <span aria-hidden="true">/</span><span aria-current="page">{product.name}</span>
      </nav>
      <div className="zpd-columns">
        <ProductGallery key={product.id + ":" + pack} {...props} line={line} />
        <div className="zpd-info">
          <div className="zpd-meta">
            <span><i />{pageContent.eyebrow}</span>
            <span className="zpd-stock" data-available={available}>{status}</span>
          </div>
          <h1 id="zpd-title">{product.name}</h1>
          {liveRatingAvg > 0 && <div className="zpd-stars">
            <Ionicons name="star" color="#b57b1e" size={17} />
            {liveRatingAvg.toFixed(1)} · {reviewCountDisplay} {reviewCountDisplay === 1 ? "review" : "reviews"}
          </div>}
          <div aria-live="polite" aria-atomic="true" className="zpd-price">
            <strong>{priceText(displayPrice)}</strong>
            {showMrp && <del>{priceText(mrp)}</del>}
            {offPct > 0 && <b>Save {offPct}%</b>}
            {pack && <span>/ {pack}</span>}
          </div>
          {pageContent.lead && <p className="zpd-lead">{pageContent.lead}</p>}
          {variants.length > 0 && <fieldset>
            <legend>Pack size</legend>
            <div className="zpd-options">
              {variants.map(({ label, price, tag }) => (
                <label key={label} data-selected={selectedVariantLabel === label}>
                  <input type="radio" name={"pack-" + product.id} checked={selectedVariantLabel === label}
                    onChange={() => onSelectVariant(label)} value={label} />
                  <span>{label}</span><small>{priceText(price)}</small>{tag && <em>{tag}</em>}
                </label>
              ))}
            </div>
          </fieldset>}
          {available ? (
            <div className="zpd-actions" ref={actions}>
              {quantity ? (
                <div className="zpd-qty" role="group" aria-label="Quantity in your bag">
                  <button type="button" aria-label="Decrease quantity" onClick={onRemoveFromCart}>−</button>
                  <output aria-live="polite">{quantity}</output>
                  <button type="button" disabled={quantity >= getMaxOrderQuantity(product)}
                    aria-label="Increase quantity" onClick={onAddToCart}>+</button>
                </div>
              ) : (
                <button type="button" aria-label="Add to bag" className="zpd-add" onClick={onAddToCart}>
                  <Ionicons name="bag-outline" color="currentColor" size={20} />Add to bag
                </button>
              )}
              {quantity > 0 || !product.isLocalDemo ? (
                <button className="zpd-go" aria-label={quantity ? "View bag" : "Buy now"} type="button" onClick={onBuyNow}>
                  {quantity ? "View bag" : "Buy now"}<Ionicons name="arrow-forward" color="currentColor" size={18} />
                </button>
              ) : null}
            </div>
          ) : <div className="zpd-note">{isComingSoon ? comingSoonNote || status : status}</div>}
          {product.isLocalDemo ? (
            <div className="zpd-note"><Ionicons name="information-circle-outline" size={19} color="currentColor" />
              Sample prices and stock. Preview checkout from your bag.</div>
          ) : pageContent.delivery && (
            <div className="zpd-note"><Ionicons name="car-outline" color="currentColor" size={21} />
              <span><b>{pageContent.delivery.title}</b> {pageContent.delivery.body}</span></div>
          )}
          {product.trustChips?.length > 0 && <div className="zpd-trust">
            {product.trustChips.map(({label,icon}) => <span key={label}>
              <Ionicons name={icon} size={17} color="currentColor" />{label}
            </span>)}
          </div>}
          {specs.length > 0 && <details className="zpd-specs">
            <summary>Product details</summary>
            <dl>
              {specs.map(row => <div key={row.key}>
                <dt>{row.label}</dt>
                <dd>{row.key === "pack" && pack ? pack : row.value}</dd>
              </div>)}
            </dl>
          </details>}
          {details.length > 0 && <details><summary>Product highlights</summary>
            <ul>{details.map((detail) => <li key={detail}>{detail}</li>)}</ul>
          </details>}
        </div>
      </div>
    </section>
  );
}
