import React, { useEffect, useId, useRef, useState } from "react";
import AccountShell, { AccountError, AccountHeader, AccountLink, Icon, LoadingAccount } from "./AccountShell.web";
import OrderSummary, { ItemImage, Status } from "./OrderSummary.web";
import { AddressFields, AddressTypes, Field, focusProblem } from "./AccountEditor.web";
import { accountDate, addressLines, orderMatches } from "../../utils/accountDisplay";
import { webDeliveryErrors } from "../../utils/webDelivery";
import { formatINR } from "../../utils/currency";
import { getActiveProgressStep, isCancelledOrder, isDeliveredOrder, ORDER_PROGRESS_STEPS } from "../../utils/orderStatus";
import { formatPaymentStatusLabel, getInvoiceStatusBadge, resolveOrderRef } from "../../utils/orderInvoiceMeta";
import OrderLiveMapCard from "../orders/OrderLiveMapCard";
import PaymentStatusBanner from "../payments/PaymentStatusBanner";
import OrderReturnRequest from "../orders/OrderReturnRequest";
import "./orderStyles";

const filters = [["all", "All"], ["active", "Active"], ["delivered", "Delivered"], ["cancelled", "Cancelled"]];

function OrderAddressEdit({ order, actions }) {
  const [errors, setErrors] = useState({});
  const { addressForm, onAddressChange, onSaveAddress, onCancelEdit, savingOrderId } = actions;
  const change = (key, value) => {
    setErrors(prev => ({ ...prev, [key]: "" }));
    onAddressChange(key, value);
  };
  return (
    <form className="zac-change" noValidate onSubmit={event => {
      event.preventDefault();
      const next = webDeliveryErrors(addressForm);
      setErrors(next);
      if (!savingOrderId && !focusProblem(event.currentTarget, next)) onSaveAddress(order._id);
    }}>
      <fieldset disabled={!!savingOrderId}>
        <h3>Update this order’s address</h3>
        <AddressTypes value={addressForm.addressType} onChange={change} />
        <div className="zac-fields">
          <Field name="fullName" label="Full name" autoComplete="shipping name" value={addressForm.fullName}
            onChange={change} error={errors.fullName} />
          <Field name="phone" label="Mobile number" type="tel" autoComplete="shipping tel" value={addressForm.phone}
            onChange={change} error={errors.phone} />
          <AddressFields form={addressForm} onChange={change} errors={errors} />
          <Field name="note" label="Delivery note" optional value={addressForm.note} onChange={change} />
        </div>
        <div className="zac-save">
          <button type="button" onClick={onCancelEdit}>Cancel</button>
          <button className="zf-submit" type="submit">{savingOrderId ? "Saving…" : "Save address"}</button>
        </div>
      </fieldset>
    </form>
  );
}

function OrderBill({ order }) {
  const { shippingAddress: address, priceBreakdown: bill = {} } = order;
  const lines = addressLines(address);
  const amounts = [
    ["Items", bill.itemsTotal], ["Delivery", bill.deliveryFee], ["Service fee", bill.platformFee],
    ...(bill.discountAmount > 0 ? [["Discount " + (order.coupon?.code || ""), -bill.discountAmount]] : []),
  ];
  return (
    <>
      <ul className="zao-products">
        {(order.products || []).map((item, i) => (
          <li key={i}>
            <ItemImage item={item} />
            <div><strong>{item.name?.split(" — ")[0] || "Item"}</strong>
              <small>{[item.variantLabel || item.unit, "Qty " + item.quantity].filter(Boolean).join(" · ")}</small>
            </div>
            <b>{formatINR(item.price * item.quantity)}</b>
          </li>
        ))}
      </ul>
      <div className="zao-bill">
        <div>
          {order.channel !== "walk_in" && lines.length > 0 && <>
            <h3>Delivery address</h3>
            <address>{[address.fullName, ...lines, address.phone, address.note].filter(Boolean)
              .map((line, i) => <div key={i}>{line}</div>)}</address>
          </>}
          <h3>Payment</h3>
          <p>{[order.paymentMethod, order.paymentStatus && formatPaymentStatusLabel(order.paymentStatus)].filter(Boolean).join(" · ")}</p>
          {order.razorpay?.paymentId && <small>{order.razorpay.paymentId}</small>}
          {order.invoice?.number && <small>{[order.invoice.number, getInvoiceStatusBadge(order).label,
            accountDate(order.invoice.issueDate)].filter(Boolean).join(" · ")}</small>}
          {order.invoice?.notes && <small>{order.invoice.notes}</small>}
        </div>
        <dl>
          {amounts.map(([title,value]) => value != null && <div key={title}><dt>{title}</dt><dd>{formatINR(value)}</dd></div>)}
          <div><dt>Order total</dt><dd>{formatINR(order.totalPrice)}</dd></div>
          {order.invoice?.taxAmount > 0 && <small>Includes {formatINR(order.invoice.taxAmount)} tax</small>}
        </dl>
      </div>
    </>
  );
}

function OrderCard({ order, actions }) {
  const detailsId = useId();
  const id = order._id;
  const { preview, user, token, onReload, expandedOrderId, onToggleDetails } = actions;
  const expanded = expandedOrderId === id;
  const delivered = isDeliveredOrder(order.status);
  const shipped = ["ready_for_pickup", "shipped", "out_for_delivery"].includes(order.status);
  const walkIn = order.channel === "walk_in";
  const showMap = !preview && !walkIn && shipped;
  const step = getActiveProgressStep(order.status);
  const partner = order.assignedDeliveryUser;
  const canEdit = !preview && !walkIn && actions.canEditAddress(order);
  return (
    <article className="zac-card zao-card" aria-label={"Order " + resolveOrderRef(order)}>
      <div className="zac-row">
        <span className="zao-reference">Order #{resolveOrderRef(order)}</span>
        <Status order={order} />
      </div>
      <OrderSummary order={order} />
      {!walkIn && !isCancelledOrder(order.status) && order.status !== "pending_payment" && (!delivered || expanded) &&
        <ol className="zao-trail" aria-label="Order progress">
          {ORDER_PROGRESS_STEPS.map(({ key, title }, index) =>
            <li key={key} data-done={index <= step} aria-current={index === step ? "step" : undefined}><span>{title}</span></li>)}
        </ol>}
      {!preview && order.status === "pending_payment" && order.paymentStatus === "pending" &&
        <PaymentStatusBanner {...{ order, user, token }} onRefresh={onReload} />}
      <div className="zao-actions">
        <button type="button" aria-expanded={expanded} aria-controls={detailsId} onClick={() => onToggleDetails(id)}>
          {expanded ? "Hide details" : "View details"}<Icon name={expanded ? "chevron-up" : "chevron-down"} size={16} />
        </button>
        {preview ? <AccountLink to="Shop">Shop again<Icon name="arrow-forward" size={16} /></AccountLink>
          : <button type="button" disabled={!!actions.reorderingOrderId} onClick={() => actions.onReorder(id)}>
            <Icon name="refresh-outline" size={16} />{actions.reorderingOrderId === id ? "Adding…" : "Order again"}
          </button>}
      </div>
      <div hidden={!expanded} id={detailsId}>
        {expanded && <div className="zao-panel">
          {showMap && <>
            {partner?.name && <div className="zac-row">
              <strong>{partner.name}</strong>{partner.phone && <a href={"tel:" + partner.phone.replace(/[^+0-9]/g, "")}>Call delivery partner</a>}
            </div>}
            <OrderLiveMapCard orderId={id} />
          </>}
          <OrderBill order={order} />
          {!preview && <>
            <div className="zao-links">
              <button type="button" disabled={!!actions.downloadingOrderId} onClick={() => actions.onDownloadInvoice(order)}>
                <Icon name="document-text-outline" />{actions.downloadingOrderId === id ? "Preparing…" : "Invoice"}
              </button>
              {canEdit && actions.editingOrderId !== id && <button type="button" onClick={() => actions.onOpenEdit(order)}>
                <Icon name="location-outline" />Change address
              </button>}
              {delivered && <button type="button" disabled={!!order.reward?.claimedAt || !!actions.claimingRewardOrderId}
                onClick={() => actions.onClaimReward(id)}><Icon name="gift-outline" />
                {order.reward?.claimedAt ? "Reward claimed" : actions.claimingRewardOrderId === id ? "Claiming…" : "Claim reward"}
              </button>}
            </div>
            {actions.editingOrderId === id && (canEdit ? <OrderAddressEdit {...{ order, actions }} />
              : <p role="status">The time to change this order’s address has passed.</p>)}
            <OrderReturnRequest order={order} token={token} onChanged={onReload} />
          </>}
        </div>}
      </div>
    </article>
  );
}

export default function AccountOrders(props) {
  const { user, preview, orders, loading, refreshing, error, success, onRefresh, onDismissSuccess,
    visibleOrders, renderCount, onLoadMore, filter, counts, onFilterChange, requestedOrder } = props;
  const [search, setSearch] = useState("");
  const notice = useRef(null);
  useEffect(() => {
    if (success || error) notice.current?.scrollIntoView({ block:"nearest" });
  }, [success, error]);
  const results = visibleOrders.filter(order => orderMatches(order, search));
  const requested = results.find(item => item._id === requestedOrder);
  const sorted = requested ? [requested, ...results.filter(item => item !== requested)] : results;
  return (
    <AccountShell current="MyOrders" {...{ user, preview }}>
      <AccountHeader label="My account" title="My orders">
        {!preview && <button className="zac-edit" type="button" disabled={loading || refreshing} onClick={onRefresh}>
          <Icon name="refresh-outline" />{refreshing ? "Refreshing…" : "Refresh"}
        </button>}
      </AccountHeader>
      <div ref={notice}>
        <AccountError message={error} retry={onRefresh} />
        {success && <div role="status" className="zac-success">{success}
          <button type="button" aria-label="Dismiss" onClick={onDismissSuccess}><Icon name="close" /></button></div>}
      </div>
      {loading ? <LoadingAccount /> : !orders.length ? !error && (
        <div className="zac-card zao-empty">
          <Icon name="bag-handle-outline" size={36} /><h2>No orders yet</h2>
          <p>Your purchases and delivery updates will appear here.</p>
          <AccountLink to="Shop" className="zf-submit">Browse the shop <Icon name="arrow-forward" /></AccountLink>
        </div>
      ) : <>
        <div className="zao-controls">
          <div role="group" aria-label="Order status">
            {filters.map(([key, title]) => (
              <button key={key} type="button" aria-pressed={filter === key} onClick={() => onFilterChange(key)}>
                {title}<small>{counts[key]}</small>
              </button>
            ))}
          </div>
          <div className="zf-input">
            <Icon name="search-outline" size={18} />
            <input type="search" aria-label="Search orders" placeholder="Product or order ID" value={search}
              onChange={event => setSearch(event.target.value)} />
          </div>
        </div>
        <div className="zao-list">
          {sorted.slice(0,renderCount).map(order => <OrderCard key={order._id} order={order} actions={props} />)}
          {sorted.length > renderCount && <button type="button" className="zac-edit" onClick={onLoadMore}>Show more orders</button>}
          {!sorted.length && <div className="zac-card zao-empty" role="status">
            <h2>No matching orders</h2>
            <button className="zac-edit" onClick={() => { setSearch(""); onFilterChange("all"); }}>Show all orders</button>
          </div>}
        </div>
      </>}
    </AccountShell>
  );
}
