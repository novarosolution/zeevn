export function accountInitials(name) {
  return String(name || "").trim().split(/\s+/).slice(0, 2)
    .map(part => Array.from(part)[0]).join("").toUpperCase() || "Z";
}

export function accountDate(value, withDay = true) {
  if (!value) return "";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "";
  return date.toLocaleDateString("en-IN", {
    ...(withDay ? { day: "numeric" } : {}), month: "short", year: "numeric", timeZone: "Asia/Kolkata",
  });
}

export function addressLines(address) {
  const join = values => values.map(value => String(value || "").trim()).filter(Boolean).join(", ");
  if (!address?.line1 && !address?.city && !address?.postalCode) return [];
  return [
    join([address.houseNumber, address.line1, address.landmark]),
    join([address.city, address.state, address.postalCode || address.pincode, address.country]),
  ].filter(Boolean);
}

export function addressDraft(value = {}) {
  const input = value || {};
  const fields = ["houseNumber", "line1", "landmark", "city", "state", "postalCode", "country"];
  const draft = Object.fromEntries(fields.map(key => [key, String(input[key] || "").trim()]));
  return {
    ...draft, country: draft.country || "India", postalCode: draft.postalCode || input.pincode || "",
    addressType: ["Home", "Work", "Other"].includes(input.addressType) ? input.addressType : "Home",
    latitude: input.latitude ?? null, longitude: input.longitude ?? null,
  };
}

export function changeAddress(form, key, value) {
  const next = { ...form, [key]: value };
  if (["line1", "city", "state", "postalCode", "country"].includes(key)) {
    next.latitude = null;
    next.longitude = null;
  }
  return next;
}

export function orderMatches(order, query) {
  const text = query.trim().toLowerCase();
  if (!text) return true;
  const products = Array.isArray(order.products) ? order.products : [];
  const searchable = [order._id, "#" + String(order._id || "").slice(-6), order.invoice?.number,
    ...products.flatMap(item => [item.name, item.variantLabel, item.unit])].filter(Boolean).join(" ").toLowerCase();
  return text.split(/\s+/).every(term => searchable.includes(term));
}

export function orderSections(orders, filter) {
  const activeOrders = [];
  const historyOrders = [];
  const delivered = [];
  const cancelled = [];
  for (const order of orders) {
    if (order.status !== "delivered" && order.status !== "cancelled") {
      activeOrders.push(order);
    } else {
      historyOrders.push(order);
      (order.status === "delivered" ? delivered : cancelled).push(order);
    }
  }
  const counts = { all:orders.length, active:activeOrders.length, delivered:delivered.length, cancelled:cancelled.length };
  const visibleOrders = filter === "active" ? activeOrders : filter === "delivered" ? delivered :
    filter === "cancelled" ? cancelled : orders;
  return { activeOrders, historyOrders, visibleOrders, counts };
}
