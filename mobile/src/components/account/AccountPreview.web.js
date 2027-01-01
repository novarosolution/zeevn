import React, { useState, useSyncExternalStore } from "react";
import { LOCAL_DEMO_PRODUCTS } from "../../content/localDemoProducts";
import { productToCartLine } from "../../utils/productCart";
import { calculateCartBill } from "../../utils/cartDelivery";
import { orderSections } from "../../utils/accountDisplay";
import AccountEditor from "./AccountEditor.web";
import AccountProfile from "./AccountProfile.web";
import AccountOrders from "./AccountOrders.web";

// A separate, in-memory sample. Never write preview edits to the account, cart or device storage.
const initial = {
  name:"Meera Patel", email:"meera@example.com", phone:"0000000000",
  rewardPoints:180, createdAt:"2026-04-12",
  defaultAddress:{ addressType:"Home", houseNumber:"12", line1:"Sample Street, Sector 7",
    city:"Gandhinagar", state:"Gujarat", postalCode:"382007", country:"India" },
};
let sample = initial;
const listeners = new Set();
function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
function save(patch) {
  sample = { ...sample, ...patch };
  listeners.forEach(listener => listener());
}

function example(_id, status, createdAt, items) {
  const products = items.map(([index, pack, quantity = 1]) => ({
    ...productToCartLine(LOCAL_DEMO_PRODUCTS[index], pack), quantity,
  }));
  const itemsTotal = products.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const { total, platformFee } = calculateCartBill(itemsTotal, products.length);
  return {
    _id, status, createdAt, products, totalPrice:total,
    paymentMethod:"Cash on Delivery", paymentStatus:status === "delivered" ? "paid" : status === "cancelled" ? "cancelled" : "pending",
    priceBreakdown:{ itemsTotal, platformFee, deliveryFee:0 },
    shippingAddress:{ ...initial.defaultAddress, fullName:initial.name, phone:initial.phone },
  };
}
const orders = [
  example("ZV1028", "out_for_delivery", "2026-12-31", [[0, "500 ml"], [3]]),
  example("ZV1016", "delivered", "2026-12-19", [[1, "1 L"]]),
  example("ZV1009", "delivered", "2026-12-04", [[2, "", 2], [0, "1 L"]]),
  example("ZV1002", "cancelled", "2026-11-21", [[3]]),
];

function SampleOrders({ route, user }) {
  const requestedOrder = route.params?.orderId;
  const [expanded, setExpanded] = useState(requestedOrder || "");
  const [filter, setFilter] = useState(route.params?.initialFilter === "delivered" ? "delivered" : "all");
  const { visibleOrders, counts } = orderSections(orders, filter);
  return <AccountOrders preview {...{ user, orders, filter, counts, visibleOrders, requestedOrder }}
    renderCount={orders.length} onFilterChange={setFilter} expandedOrderId={expanded}
    onToggleDetails={id => setExpanded(current => current === id ? "" : id)} />;
}

export default function AccountPreview({ navigation, route }) {
  const user = useSyncExternalStore(subscribe, () => sample);
  if (route.name === "Profile") return <AccountProfile preview {...{ user, orders }} />;
  if (route.name === "MyOrders") return <SampleOrders user={user} route={route} />;
  return <AccountEditor preview {...{ navigation, route, user }} current={route.name} onSave={save} />;
}
