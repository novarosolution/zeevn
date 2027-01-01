import React, { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { StoreLink } from "../kankreg/StoreLink";
import { SHOP_SCREEN_UI } from "../../content/shopPageContent";
import { packScene, scenePhoto } from "../../content/storeMedia";
import { useCart } from "../../context/CartContext";
import { WEB_FONT_STACK_BODY, WEB_FONT_STACK_DISPLAY } from "../../theme/webTypography";
import { formatINR, formatINRWhole } from "../../utils/currency";
import { getImageUriCandidates } from "../../utils/image";
import { injectWebCssOnce } from "../../utils/injectWebCssOnce";
import { getMaxOrderQuantity, getProductCardFlags } from "../../utils/productAvailability";
import { productToCartLine } from "../../utils/productCart";
import { getProductRating, packUnitPrice } from "../../utils/shopFilters";

const priceText = (value) => Number.isInteger(value) ? formatINRWhole(value) : formatINR(value);

function PackImage({ product, scene, index }) {
  const [attempt, setAttempt] = useState(0);
  const catalog = getImageUriCandidates(product.image || product.images?.[0], { width: 640, quality: "auto:good" });
  const src = [scenePhoto(scene, true), ...catalog].filter(Boolean)[attempt];
  return src ? (
    <img src={src} alt="" loading={index < 4 ? "eager" : "lazy"} decoding="async"
      data-studio={Boolean(scene && attempt === 0)} onError={() => setAttempt(attempt + 1)} />
  ) : <Ionicons name="image-outline" size={42} color="currentColor" />;
}

function ShopProductCard({ product, packs, picked, index, navigation, single, onPick, showUnitPrice }) {
  const { addToCart, removeFromCart, getItemQuantity } = useCart();
  const line = productToCartLine(product, picked?.label);
  const size = line.variantLabel || product.unit;
  const scene = packScene(product, size);
  const quantity = getItemQuantity(product.id, line.variantLabel);
  const limit = getMaxOrderQuantity(product);
  const full = getItemQuantity(product.id) >= limit;
  const flags = getProductCardFlags(product);
  const copy = SHOP_SCREEN_UI.card;
  const status = flags.isComingSoon ? copy.comingSoon : flags.isAvailableAtCounter ? "In store only"
    : flags.isOutOfStock ? copy.soldOut : "";
  const mrp = Number(picked?.mrp ?? (product.variants?.length > 1 ? null : product.mrp));
  const rating = getProductRating(product);
  const comparison = showUnitPrice && !status ? packUnitPrice(line.price, size) : "";
  const pack = line.variantLabel;
  const href = "/product/" + encodeURIComponent(product.id) + (pack ? "?pack=" + encodeURIComponent(pack) : "");
  const name = [product.name, size].filter(Boolean).join(", ");
  const go = () => navigation.navigate("Product", { productId: product.id, pack });
  const add = () => { if (!full && !status) addToCart(line); };

  return (
    <article className={single ? "zpack zpack-feature" : "zpack"}>
      <StoreLink href={href} onNavigate={go} aria-label={name}>
        <div className="zpack-photo">
          <PackImage key={scene + product.image} product={product} scene={scene} index={index} />
          {!product.isLocalDemo && product.badgeText && <span>{product.badgeText}</span>}
          {rating > 0 && rating <= 5 && <span className="zpack-rating" aria-label={rating + " out of 5"}>
            <Ionicons name="star" color="#975511" size={13} />{rating.toFixed(1)}
            {product.reviewCount > 0 ? " (" + product.reviewCount + ")" : null}
          </span>}
        </div>
        <h2>{product.name}</h2>
      </StoreLink>
      {single && product.description && <p className="zpack-intro">{product.description}</p>}
      {flags.isComingSoon && flags.comingSoonNote && <div className="zpack-note">{flags.comingSoonNote}</div>}
      <div className="zpack-bottom">
        <div className="zpack-row">
          <div className="zpack-price" aria-live="polite">{priceText(line.price)}
            {mrp > line.price && <s>{priceText(mrp)}</s>}
            {comparison && <small>{comparison}</small>}
          </div>
          {packs.length > 1 ? (
            <label>
              <select aria-label={"Pack size for " + product.name} value={picked.label}
                onChange={(event) => onPick(event.target.value)}>
                {packs.map((p) => <option key={p.label} value={p.label}>{p.label}</option>)}
              </select>
              <Ionicons name="chevron-down" size={14} color="currentColor" />
            </label>
          ) : size && <span>{size}</span>}
        </div>
        {quantity ? (
          <div className="zpack-qty" role="group" aria-label={name}>
            <button type="button" aria-label={"Remove one " + name} onClick={() => removeFromCart(product.id, pack)}>
              <Ionicons name="remove" size={20} color="currentColor" />
            </button>
            <span aria-live="polite">{quantity} in bag</span>
            <button type="button" disabled={full || !!status} aria-label={"Add one " + name} onClick={add}>
              <Ionicons name="add" size={20} color="currentColor" />
            </button>
          </div>
        ) : (
          <button className="zpack-add" type="button" disabled={!!status || full} onClick={add}
            aria-label={(status || (full ? "Limit reached" : copy.addLabel)) + ", " + name}>
            {!status && !full && <Ionicons name="bag-add-outline" size={18} color="currentColor" />}
            {status || (full ? "Limit reached" : copy.addLabel)}
          </button>
        )}
      </div>
    </article>
  );
}

export default function ShopProductGrid({ results, navigation, sortKey, showUnitPrice = false }) {
  const [choices, setChoices] = useState({});
  const cards = results.map(({ product, packs }) => {
    const picked = packs.find((pack) => pack.label === choices[product.id]) || packs[0];
    return { product, packs, picked, price: Number(picked?.price ?? product.price) };
  });
  // The user can change a pack after sorting. Keep the visible prices in order.
  if (sortKey === "price-asc" || sortKey === "price-desc") {
    cards.sort((a, b) => sortKey === "price-asc" ? a.price - b.price : b.price - a.price);
  }
  return (
    <div className="zpack-grid">
      {cards.map(({ product, packs, picked }, index) => (
        <ShopProductCard key={product.id} product={product} packs={packs} index={index} navigation={navigation}
          showUnitPrice={showUnitPrice} picked={picked} single={results.length === 1}
          onPick={(value) => setChoices((previous) => ({ ...previous, [product.id]: value }))} />
      ))}
    </div>
  );
}

injectWebCssOnce("zeevan-pack-grid", `
.zpack-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:clamp(14px,1.6vw,25px); }
.zpack { --pad:clamp(13px,1.3vw,20px); min-width:0; display:flex; flex-direction:column; border-radius:20px;
  background:var(--card); border:1px solid var(--line); box-shadow:0 5px 16px #36271206; overflow-wrap:anywhere; }
.zpack a { display:block; color:inherit; text-decoration:none; border-radius:inherit; }
.zpack-photo { background:#efe8d8; color:#244232; aspect-ratio:1.065; position:relative; display:grid; place-items:center;
  overflow:hidden; border-radius:19px 19px 0 0; }
.zpack-photo img { width:100%; height:100%; position:absolute; object-fit:contain; transition:transform .55s cubic-bezier(.2,.65,.3,1); }
.zpack-photo img[data-studio=true] { object-fit:cover; }
.zpack-photo span { position:absolute; top:11px; left:11px; padding:5px 10px; max-width:48%; border-radius:16px;
  background:#fffcf3f2; font-size:13px; font-weight:700; }
.zpack-photo .zpack-rating { right:11px; left:auto; display:flex; align-items:center; gap:4px; }
.zpack h2 { margin:var(--pad) var(--pad) 6px; font:400 clamp(19px,1.55vw,24px)/1.18 ${WEB_FONT_STACK_DISPLAY}; letter-spacing:-.035em; }
.zpack-note { margin:0 var(--pad) 8px; font-size:14px; color:var(--muted); }
.zpack-bottom { padding:0 var(--pad) var(--pad); margin-top:auto; }
.zpack-row { display:flex; flex-wrap:wrap; align-items:center; gap:5px; min-height:42px; margin-bottom:10px; justify-content:space-between; }
.zpack-row > span { color:var(--muted); font-size:15px; }
.zpack-price { display:flex; align-items:baseline; flex-wrap:wrap; gap:5px; font-size:21px; font-weight:700; }
.zpack-price s { font-size:14px; color:var(--muted); font-weight:400; }
.zpack-row label { position:relative; max-width:100%; display:flex; align-items:center; }
.zpack select { appearance:none; border-radius:10px; background:var(--paper); border:1px solid var(--line);
  color:inherit; padding:0 30px 0 12px; font:600 14px ${WEB_FONT_STACK_BODY}; cursor:pointer; min-height:38px; max-width:100%; }
.zpack label > :last-child { position:absolute; pointer-events:none; right:9px; }
.zpack button, .zpack-qty { font:600 15px ${WEB_FONT_STACK_BODY}; display:flex; align-items:center; justify-content:center; min-height:45px; border:none; border-radius:28px; }
.zpack button { cursor:pointer; transition:background .2s; }
.zpack-add,.zpack-qty { background:var(--ink); color:var(--on); gap:8px; width:100%; }
.zpack-qty { justify-content:space-between; gap:2px; }
.zpack-qty button { width:44px; color:inherit; background:transparent; }
.zpack button:disabled { opacity:.62; cursor:default; }
.zpack-feature { grid-column:1/-1; --pad:clamp(18px,3vw,42px); }
.zpack-feature h2 { font-size:clamp(24px,2.65vw,38px); }
.zpack-intro { margin:5px var(--pad) 14px; color:var(--muted); display:-webkit-box; -webkit-box-orient:vertical;
  -webkit-line-clamp:3; overflow:hidden; max-width:64ch; }
@media(min-width:641px) {
  .zpack-feature { position:relative; --photo:min(39%,370px); padding-left:var(--photo);
    min-height:clamp(280px,33vw,370px); box-sizing:border-box; justify-content:center; }
  .zpack-feature .zpack-photo { position:absolute; left:0; top:0; width:var(--photo); height:100%; border-radius:19px 0 0 19px; }
  .zpack-feature .zpack-bottom { max-width:326px; margin-top:0; }
  .zpack-feature .zpack-price { font-size:24px; }
}
@media(hover:hover){
  .zpack a:hover img { transform:scale(1.045); }
  .zpack-add:enabled:hover { background:#365d3d; color:white; }
  .zpack-qty button:enabled:hover { background:#949c844a; }
  .zpack select:hover { border-color:var(--muted); }
}
@media(max-width:980px) { .zpack-grid { grid-template-columns:repeat(3,minmax(0,1fr)); } }
@media(max-width:820px) { .zpack-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
@media(max-width:540px){
  .zpack-grid { gap:14px 10px; }
  .zpack { --pad:10px; border-radius:15px; }
  .zpack:not(.zpack-feature) h2 { font-size:clamp(16px,4.4vw,20px); margin-bottom:2px; }
  .zpack-feature { --pad:16px; }
  .zpack-intro { font-size:15px; }
  .zpack-photo { aspect-ratio:1; border-radius:14px 14px 0 0; }
  .zpack-photo span { font-size:11px; top:6px; left:6px; padding:3px 6px; }
  .zpack-photo .zpack-rating { right:6px; }
  .zpack-price { font-size:17px; }
  .zpack-row { margin-bottom:7px; gap:3px; }
  .zpack select { font-size:13px; padding:0 22px 0 7px; min-height:39px; }
  .zpack label > :last-child { right:5px; }
  .zpack-row > span,.zpack button,.zpack-qty { font-size:14px; }
  .zpack-add { gap:5px; }
}
@media(max-width:368px){
  .zpack:not(.zpack-feature) { --pad:7px; }
  .zpack-price { font-size:16px; }
  .zpack-qty,.zpack button { font-size:13px; }
  .zpack-qty button { width:34px; }
}
@media(max-width:640px){
  .zpack-feature .zpack-photo { aspect-ratio:1.1; }
  .zpack-feature .zpack-intro { -webkit-line-clamp:2; }
}
@media(min-width:981px) and (max-height:780px){
  .zpack:not(.zpack-feature) { --pad:12px; }
  .zpack-row { margin-bottom:5px; }
}
@media(prefers-reduced-motion:no-preference){
  .zpack { animation:zpack-arrive .45s ease-out both; }
  .zpack:nth-child(2) { animation-delay:45ms; }
  .zpack:nth-child(3) { animation-delay:90ms; }
  .zpack:nth-child(4) { animation-delay:135ms; }
  @keyframes zpack-arrive { from { opacity:0; transform:translateY(9px); } }
}
@media(prefers-reduced-motion:reduce){ .zpack img,.zpack button,.zshop button { transition:none; } }
`);
