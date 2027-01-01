import React, { useId, useRef, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import StoreFormPage from "../kankreg/StoreFormPage.web";
import { StoreLink } from "../kankreg/StoreLink";
import { ADDRESS_TYPES } from "../address/AddressTypeSelector";
import { PAYMENT_METHODS } from "../../content/appContent";
import { STORE_RULES } from "../../content/storefrontContent";
import { cartDeliveryLabel } from "../../utils/cartDelivery";
import { webDeliveryErrors } from "../../utils/webDelivery";
import { formatINR } from "../../utils/currency";
import { cartLineKey } from "../../utils/productCart";
import { getProductThumbImageUri } from "../../utils/image";
import { packScene, scenePhoto } from "../../content/storeMedia";
import CheckoutPlacingOverlay from "../loading/CheckoutPlacingOverlay";
import "./webCheckoutStyles";

function Icon({ name, size = 18 }) {
  return <span className="zco-icon" aria-hidden="true"><Ionicons name={name} size={size} color="currentColor" /></span>;
}

function OrderLine({ item }) {
  const [failed, setFailed] = useState(false);
  const label = item.variantLabel || item.unit;
  const suffix = " — " + item.variantLabel;
  const name = item.name || "Product";
  const title = item.variantLabel && name.endsWith(suffix) ? name.slice(0, -suffix.length) : name;
  const thumb = scenePhoto(packScene(item, label), true) || getProductThumbImageUri(item.image);
  return (
    <li>
      <div className="zco-photo">
        {thumb && !failed ? <img src={thumb} onError={() => setFailed(true)} alt="" /> : <Icon name="bag-outline" />}
      </div>
      <div><strong>{title}</strong><small>{label && label + " · "}Qty {item.quantity}</small></div>
      <span>{formatINR(item.price * item.quantity)}</span>
    </li>
  );
}

function OrderSummary({ items, bill, delivery, coupon, onBack, review, preview }) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const known = delivery.checked && delivery.serviceable;
  const waiting = preview ? "Not quoted" : delivery.pending ? "Checking…" : "Pending";
  const shipping = cartDeliveryLabel(delivery, formatINR, waiting, "Free");
  return (
    <aside className="zco-summary" aria-label="Order summary" data-expanded={review || expanded}>
      <div className="zco-view" aria-hidden="true" />
      {!review && (
        <button className="zco-toggle" type="button" onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded} aria-controls={id}>
          <Icon name="bag-handle-outline" size={20} /> Order summary ({count})
          <Icon name={expanded ? "chevron-up" : "chevron-down"} size={16} />
          <b>{!known && <small>Estimated</small>}{formatINR(bill.total)}</b>
        </button>
      )}
      <div className="zco-detail" id={id}>
        <div className="zco-row">
          <h2>Order summary</h2>
          <StoreLink href="/cart" onNavigate={onBack}>{preview ? "View bag" : "Edit bag"}</StoreLink>
        </div>
        <ul>{items.map(item => <OrderLine key={cartLineKey(item)} item={item} />)}</ul>
        {coupon && <Coupon {...coupon} />}
        <dl>
          <div><dt>Subtotal</dt><dd>{formatINR(bill.subtotal)}</dd></div>
          {bill.discount > 0 && <div><dt>Discount · {bill.code}</dt><dd>−{formatINR(bill.discount)}</dd></div>}
          <div><dt>Delivery</dt><dd>{shipping}</dd></div>
          <div><dt>Service fee</dt><dd>{formatINR(bill.platformFee)}</dd></div>
        </dl>
        <div className="zco-row zco-total" aria-live="polite" aria-atomic="true">
          {known ? "Total" : "Estimated total"}<b>{formatINR(bill.total)}</b>
        </div>
        {!known && !preview && !delivery.checked &&
          <small>Delivery charges depend on your address.</small>}
      </div>
    </aside>
  );
}

function Coupon({ value, onChange, onApply, busy, applied, error }) {
  return (
    <div className="zco-coupon">
      <form onSubmit={event => {
        event.preventDefault();
        if (!busy && value.trim()) onApply();
      }}>
        <div className="zf-input">
          <Icon name="pricetag-outline" />
          <input aria-label="Coupon code" placeholder="Coupon code" autoCapitalize="characters"
            autoComplete="off" value={value} disabled={busy || !!applied}
            onChange={event => onChange(event.target.value)} />
        </div>
        {applied
          ? <button key="remove" type="button" onClick={() => onChange("")}>Remove</button>
          : <button key="apply" type="submit" disabled={busy || !value.trim()}>{busy ? "Checking…" : "Apply"}</button>}
      </form>
      {error && <span className="zf-problem" role="alert">{error}</span>}
    </div>
  );
}

function DeliveryFields({ form, onChange, errors, location, preview, onSample, reset, id }) {
  const input = (name, label, placeholder, autoComplete, type = "text", mode) => {
    const fieldId = id + name;
    return (
      <div className="zf-field" data-name={name} data-error={!!errors[name]}>
        <label htmlFor={fieldId}>{label}</label>
        <div className="zf-input">
          <input id={fieldId} name={name} placeholder={placeholder} type={type} inputMode={mode}
            autoComplete={preview ? "off" : autoComplete} value={form[name] || ""}
            required={!["note", "country", "landmark"].includes(name)}
            onChange={event => onChange(name, event.target.value)}
            aria-invalid={!!errors[name]} aria-describedby={errors[name] ? fieldId + "-error" : undefined} />
        </div>
        {errors[name] && <span className="zf-problem" id={fieldId + "-error"}>{errors[name]}</span>}
      </div>
    );
  };
  const india = /^(india|in)?$/i.test(form.country?.trim() || "");
  return (
    <>
      <div className="zco-row">
        <h2>Contact details</h2>
        {preview && <button type="button" className="zco-link" onClick={() => { reset(); onSample(); }}>Use sample address</button>}
      </div>
      <div className="zco-fields">
        {input("fullName", "Full name", "Your full name", "shipping name")}
        {input("phone", "Mobile number", india ? "10-digit number" : "Phone number", "shipping tel", "tel")}
      </div>
      <hr />
      <div className="zco-row">
        <h2>Delivery address</h2>
        {location?.saved && <button type="button" className="zco-link" onClick={() => { reset(); location.onSaved(); }}>
          Use saved address
        </button>}
      </div>
      {location && <div className="zco-locate">
        <button type="button" onClick={() => { reset(); location.onGps(); }} disabled={location.busy}>
          <Icon name="locate-outline" />{location.busy ? "Locating…" : "Use my location"}
        </button>
        <button type="button" disabled={location.busy} onClick={() => { reset(); location.onMap(); }}>
          <Icon name="map-outline" />Pick on map
        </button>
      </div>}
      <div className="zco-types" role="group" aria-label="Address type">
        {ADDRESS_TYPES.map(option => (
          <button key={option.key} type="button" onClick={() => onChange("addressType", option.key)}
            aria-pressed={form.addressType === option.key}>
            <Icon name={option.iconName + "-outline"} size={17} /> {option.label}
          </button>
        ))}
      </div>
      <div className="zco-fields">
        {input("houseNumber", "House or flat number", "House, flat or building", "shipping address-line1")}
        {input("line1", "Street and area", "Street, area or locality", "shipping address-line2")}
        {input("city", "City", "Your city", "shipping address-level2")}
        {input("postalCode", india ? "PIN code" : "Postal code", india ? "6 digits" : "Postal code", "shipping postal-code", "text", india ? "numeric" : "text")}
      </div>
      <details className="zco-more">
        <summary>Landmark, country &amp; delivery notes <Icon name="chevron-down" size={16} /></summary>
        <div className="zco-fields">
          {input("landmark", "Landmark", "Nearby building or shop", "shipping address-line3")}
          {input("country", "Country", "India", "shipping country-name")}
          {input("note", "Delivery instructions", "E.g. Call when you arrive", "off")}
        </div>
      </details>
    </>
  );
}

function PaymentFields({ form, rules, payment, onPayment, onEdit }) {
  const group = useId();
  return (
    <>
      <div className="zco-row">
        <h2>Deliver to</h2>
        <button type="button" className="zco-link" onClick={onEdit}><Icon name="create-outline" />Edit address</button>
      </div>
      <div className="zco-address">
        <strong>{form.fullName} · {form.addressType}</strong>
        <p>{[form.houseNumber, form.line1, form.landmark, form.city, form.postalCode, form.country || "India"].filter(Boolean).join(", ")}</p>
        <p>{form.phone}</p>
        {form.note && <p>{form.note}</p>}
      </div>
      <hr />
      <h2>Payment method</h2>
      <div className="zco-methods">
        {PAYMENT_METHODS.map(method => {
          const { available, note } = rules.pay[method.id];
          return (
            <label key={method.id} data-off={!available} data-active={available && method.id === payment}>
              <Icon name={method.icon} size={24} />
              <span><strong>{method.title}</strong><small>{note || method.subtitle}</small></span>
              <input type="radio" name={group} value={method.id} checked={available && method.id === payment}
                disabled={!available} onChange={() => onPayment(method.id)} />
            </label>
          );
        })}
      </div>
    </>
  );
}

export default function WebCheckout({
  preview = false, demoBag, items, bill, rules, payment, onPayment, form, onChange, location, onSample,
  delivery, deliveryHint, coupon, busy, placing, disabled, error, onClearError, onBack, cta, onOrder,
}) {
  const [review, setReview] = useState(false);
  const [errors, setErrors] = useState({});
  const id = useId();
  const heading = useRef(null);
  const unavailable = delivery.checked && !delivery.serviceable;
  const blocked = disabled || busy || placing || location?.busy || unavailable || !!rules.blockedBy;
  const reset = () => { setErrors({}); onClearError?.(); };
  const change = (name, value) => {
    if (errors[name] || name === "country") setErrors(previous => ({
      ...previous, [name]: "", ...(name === "country" ? { postalCode: "", phone: "" } : {}),
    }));
    onChange(name, value);
  };
  const step = next => {
    reset();
    setReview(next);
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "start" });
  };
  const next = event => {
    event.preventDefault();
    if (blocked || review) return;
    const problems = webDeliveryErrors(form);
    const first = Object.keys(problems)[0];
    if (first) {
      setErrors(problems);
      const field = event.currentTarget.elements.namedItem(first);
      field?.focus({ preventScroll: true });
      field?.scrollIntoView({ block: "center" });
      return;
    }
    step(true);
  };
  const action = !review ? delivery.pending ? "Checking delivery…" : "Continue to payment"
    : preview ? "Finish preview" : placing ? "Placing order…" : cta;
  return (
    <StoreFormPage className="zco">
      <section className="zco-page" data-review={review} inert={placing || undefined}>
        <header>
          <h1 ref={heading} tabIndex={-1}>Checkout</h1>
          <ol aria-label="Checkout progress">
            <li aria-current={!review ? "step" : undefined}><b>{review ? <Icon name="checkmark" /> : "1"}</b>Delivery</li>
            <li aria-current={review ? "step" : undefined}><b>2</b>Payment</li>
          </ol>
        </header>
        {preview && <div className="zco-notice"><Icon name="information-circle-outline" />Local preview · No order or payment will be made.</div>}
        {demoBag && <div className="zf-flash" role="status">Remove demo items from your bag to place an order.</div>}
        <div className="zco-layout">
          <OrderSummary {...{ items, bill, delivery, coupon, onBack, review, preview }} />
          <div className="zco-main">
            {review
              ? <PaymentFields {...{ form, rules, payment, onPayment }} onEdit={() => step(false)} />
              : <form id={id} onSubmit={next} noValidate autoComplete={preview ? "off" : "on"}>
                  <DeliveryFields {...{ form, location, errors, preview, onSample, id, reset }} onChange={change} />
                </form>}
            {deliveryHint && <div role="status" className={unavailable ? "zf-flash" : "zco-delivery"}>
              <Icon name="bicycle-outline" size={21} />{deliveryHint}
            </div>}
            {rules.closed && <p role="status" className="zf-flash"><b>{rules.closed.title}</b> {rules.closed.message} {rules.closed.reopensIn}</p>}
            {rules.minNote && <p role="status" className="zf-flash">{rules.minNote}</p>}
            {rules.noPayment && <p role="status" className="zf-flash">{STORE_RULES.pay.none}</p>}
          </div>
          <div className="zco-actions">
            {error && <div className="zf-flash" role="alert">{error}
              <button type="button" onClick={onClearError} aria-label="Dismiss error"><Icon name="close" /></button>
            </div>}
            <StoreLink href="/cart" onNavigate={onBack}><Icon name="arrow-back" />Back to bag</StoreLink>
            {!review
              ? <button key="continue" className="zf-submit" type="submit" form={id} disabled={blocked}>
                  {action}<Icon name="arrow-forward" size={20} />
                </button>
              : <button key="order" className="zf-submit" type="button"
                  disabled={!preview && (blocked || !onOrder)} onClick={preview ? onBack : onOrder}>
                  {!preview && <Icon name="lock-closed-outline" />}{action}
                </button>}
          </div>
        </div>
      </section>
      <CheckoutPlacingOverlay visible={!!placing} />
    </StoreFormPage>
  );
}
