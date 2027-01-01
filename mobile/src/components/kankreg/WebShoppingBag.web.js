import React, { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useCart } from "../../context/CartContext";
import { useTheme } from "../../context/ThemeContext";
import { cartLineKey } from "../../utils/productCart";
import { getMaxOrderQuantity } from "../../utils/productAvailability";
import { cartDeliveryLabel } from "../../utils/cartDelivery";
import { formatINR, formatINRWhole } from "../../utils/currency";
import { getProductThumbImageUri } from "../../utils/image";
import { packScene, scenePhoto } from "../../content/storeMedia";
import { ZEEVAN_PRODUCT_LINES } from "../../content/zeevanCatalogContent";
import { StoreLink } from "./StoreLink";
import { isLocalWebPreview } from "../../services/productService";
import "./shoppingBagStyles";

const price = amount => Number.isInteger(amount) ? formatINRWhole(amount) : formatINR(amount);

function EmptyBag({ navigation }) {
  return (
    <div className="zbag-empty">
      <Ionicons name="bag-outline" size={38} color="currentColor" />
      <h1>Your bag is empty</h1>
      <p>Choose a favourite for your kitchen.</p>
      <StoreLink className="zbag-cta" href="/shop" onNavigate={() => navigation.navigate("Shop", {})}>
        Browse shop <Ionicons name="arrow-forward" size={19} color="currentColor" />
      </StoreLink>
      <nav aria-label="Shop by category">
        {ZEEVAN_PRODUCT_LINES.map(({ key, shopPill }) => (
          <StoreLink key={key} href={"/shop?pill=" + encodeURIComponent(shopPill)}
            onNavigate={() => navigation.navigate("Shop", { pill: shopPill })}>
            <img alt="" src={scenePhoto(key, true)} />
            <span>{shopPill}</span>
          </StoreLink>
        ))}
      </nav>
    </div>
  );
}

function BagItem({ item, navigation }) {
  const { addToCart, removeFromCart, removeLineFromCart } = useCart();
  const [failed, setFailed] = useState(false);
  const label = item.variantLabel || item.unit;
  const suffix = " — " + item.variantLabel;
  const name = item.name || "Product";
  const title = item.variantLabel && name.endsWith(suffix) ? name.slice(0, -suffix.length) : name;
  const scene = packScene(item, label);
  const thumb = !failed && scene ? scenePhoto(scene, true) : getProductThumbImageUri(item.image);
  const max = getMaxOrderQuantity(item);
  const link = {
    href: "/product/" + encodeURIComponent(item.id) + (item.variantLabel ? "?pack=" + encodeURIComponent(item.variantLabel) : ""),
    onNavigate: () => navigation.navigate("Product", { productId: item.id, pack: item.variantLabel || undefined }),
  };
  return (
    <li className="zbag-item">
      <StoreLink {...link} className="zbag-thumb" tabIndex={-1} aria-hidden="true">
        {thumb ? <img src={thumb} alt="" onError={() => setFailed(true)} />
          : <Ionicons name="bag-outline" size={26} color="#173d29" />}
      </StoreLink>
      <div className="zbag-copy">
        <h2><StoreLink {...link}>{title}</StoreLink></h2>
        <span>{label && label + " · "}{price(item.price)} each</span>
      </div>
      <strong className="zbag-price">{price(item.price * item.quantity)}</strong>
      <div className="zbag-controls">
        <div role="group" aria-label={"Quantity for " + item.name} className="zbag-step">
          <button type="button" aria-label={"Decrease quantity for " + item.name}
            onClick={() => removeFromCart(item.id, item.variantLabel)}>−</button>
          <output aria-live="polite">{item.quantity}</output>
          <button type="button" aria-label={"Increase quantity for " + item.name} disabled={item.quantity >= max}
            onClick={() => addToCart(item)}>+</button>
        </div>
        <button type="button" className="zbag-remove" aria-label={"Remove " + item.name}
          onClick={() => removeLineFromCart(item.id, item.variantLabel)}>
          <Ionicons name="trash-outline" size={17} color="currentColor" /><span>Remove</span>
        </button>
      </div>
    </li>
  );
}

export default function WebShoppingBag({ navigation, demo, rules, delivery, deliveryHint, platformFee,
  discount, discountCode, total, coupon, error, disabled, cta, onCheckout }) {
  const { isDark } = useTheme();
  const { cartItems, totalItems, totalAmount } = useCart();
  const ready = delivery.checked && delivery.serviceable;
  const canPreview = __DEV__ && demo && isLocalWebPreview() && cartItems.every(item => item.isLocalDemo);
  const shipping = cartDeliveryLabel(delivery, formatINR, "At checkout", "Free");
  const shop = () => navigation.navigate("Shop", {});
  return (
    <section className="zbag" data-dark={isDark} aria-label="Shopping bag">
      {!cartItems.length ? <EmptyBag navigation={navigation} /> : (
        <>
          <header>
            <h1>Your bag <small>{totalItems} {totalItems === 1 ? "item" : "items"}</small></h1>
            <StoreLink href="/shop" onNavigate={shop}>
              Continue shopping <Ionicons name="arrow-forward" size={17} color="currentColor" />
            </StoreLink>
          </header>
          <div className="zbag-layout">
            <ul aria-label="Items in your bag">{cartItems.map(item =>
              <BagItem key={cartLineKey(item)} item={item} navigation={navigation} />)}
            </ul>
            <aside aria-label="Order summary">
              <h2>Order summary</h2>
              {coupon}
              {error && <p role="alert">{error}</p>}
              <dl>
                <div><dt>Subtotal</dt><dd>{price(totalAmount)}</dd></div>
                {discount > 0 && <div><dt>Discount {discountCode}</dt><dd>−{formatINR(discount)}</dd></div>}
                <div><dt>Service fee</dt><dd>{formatINR(platformFee)}</dd></div>
                <div><dt>Delivery</dt><dd>{shipping}</dd></div>
              </dl>
              {deliveryHint && <p>{deliveryHint}</p>}
              <div className="zbag-total" aria-live="polite" aria-atomic="true">
                {ready ? "Total" : "Estimated total"} <strong>{formatINR(total)}</strong>
              </div>
              {demo ? (
                <>
                  <div className="zbag-demo">
                    <Ionicons name="information-circle-outline" size={20} color="currentColor" />
                    <span>{canPreview ? "Sample prices. Preview delivery and payment without placing an order."
                      : "Local demo with sample prices. Remove demo items to check out."}</span>
                  </div>
                  {canPreview && <button type="button" className="zbag-cta" onClick={() => navigation.push("Cart", { preview: "checkout" })}>
                    Preview checkout <span aria-hidden="true"><Ionicons name="arrow-forward" size={18} color="currentColor" /></span>
                  </button>}
                </>
              ) : (
                <>
                  {rules.closed && <p role="status"><b>{rules.closed.title}</b> {rules.closed.message} {rules.closed.reopensIn}</p>}
                  {rules.minNote && <p role="status">{rules.minNote}</p>}
                  <button type="button" className="zbag-cta" disabled={disabled} onClick={onCheckout}>
                    {cta.replace(/\s*→$/, "")}<Ionicons name="arrow-forward" size={18} color="currentColor" />
                  </button>
                </>
              )}
            </aside>
          </div>
        </>
      )}
    </section>
  );
}
