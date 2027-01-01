const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {
  WEB_PATHS, ACCOUNT_LINKS, pageLabel, webHref, signInParams, afterWebSignIn,
} = require("../src/navigation/webPaths.js");
const { searchTools } = require("../src/utils/adminToolSearch.js");
const source = (file) => fs.readFileSync(path.join(__dirname, "../src", file), "utf8");

test("all web routes have one distinct URL, title and appropriate access wrapper", () => {
  const navigation = source("navigation/AppNavigator.web.js");
  const screens = [...navigation.matchAll(/<Stack\.Screen\s+name="(\w+)"\s+component=\{(\w+)\}/g)];
  const publicPages = new Set(["Home", "Shop", "Product", "About", "Cart", "Login", "Register", "Privacy", "Terms"]);
  assert.deepEqual(screens.map(([, key]) => key).sort(), Object.keys(WEB_PATHS).sort());
  assert.equal(new Set(Object.values(WEB_PATHS)).size, screens.length);
  for (const [, key, wrapper] of screens) {
    assert.notEqual(pageLabel(key), "Zeevan");
    if (!publicPages.has(key)) {
      assert.equal(wrapper, "Protected" + key);
      assert.ok(navigation.includes("const " + wrapper + " = withAuthGuard("));
    }
  }
});

test("every admin tool maps to a registered page and detail pages restore the correct identifier", () => {
  const tools = [...source("content/adminNav.js").matchAll(/key:\s*"(Admin\w+)"/g)].map((m) => m[1]);
  const admin = Object.keys(WEB_PATHS).filter((key) => key.startsWith("Admin"));
  assert.deepEqual([...new Set([...tools, "AdminOrderDetail", "AdminReturnDetail"])].sort(), admin.sort());
  for (const key of admin) {
    const params = signInParams(key, { orderId: "ORD-1", returnId: "RET_2", token: "secret" });
    assert.deepEqual(afterWebSignIn({}, params), { name: "Home" });
    const target = afterWebSignIn({ isAdmin: true }, params);
    assert.equal(target.name, key);
    assert.ok(!JSON.stringify(target).includes("secret"));
    assert.match(webHref(target.name, target.params), /^\/admin(\/|$)/);
  }
  assert.equal(webHref("AdminOrderDetail", { orderId: "ORD-1" }), "/admin/orders/ORD-1");
  assert.equal(webHref("AdminReturnDetail", { returnId: "RET_2" }), "/admin/returns/RET_2");
  assert.deepEqual(signInParams("AdminOrderDetail", { orderId: "../bad" }), { returnTo: "AdminOrders" });
  assert.deepEqual(signInParams("AdminReturnDetail"), { returnTo: "AdminReturns" });
});

test("sign-in restores valid customer and delivery destinations, without replaying payments", () => {
  for (const [name] of [...ACCOUNT_LINKS, ["Checkout"], ["EditProfile"]]) {
    assert.deepEqual(afterWebSignIn({}, signInParams(name)), { name });
    assert.equal(webHref("Register", signInParams(name)), "/register?returnTo=" + name);
  }
  assert.deepEqual(afterWebSignIn({ isAdmin: true }), { name: "AdminDashboard" });
  const delivery = signInParams("DeliveryDashboard");
  assert.deepEqual(afterWebSignIn({}, delivery), { name: "Home" });
  assert.deepEqual(afterWebSignIn({ isDeliveryPartner: true }, delivery), { name: "DeliveryDashboard" });
  assert.deepEqual(signInParams("PickLocation"), { returnTo: "ManageAddress" });
  for (const key of ["YoupiCheckout", "OrderConfirmed"]) {
    assert.deepEqual(signInParams(key, { paymentId: "private" }), { returnTo: "MyOrders" });
  }
});

test("links encode product and shop filters and ignore unrelated or untrusted parameters", () => {
  assert.equal(webHref("Product", { productId: "a/b ?#" }), "/product/a%2Fb%20%3F%23");
  assert.equal(webHref("Product"), "/");
  assert.equal(webHref("Shop", { q: "Oil & ઘી", token: "secret" }), "/shop?q=" + encodeURIComponent("Oil & ઘી"));
  assert.equal(webHref("Login", { returnTo: "AdminOrderDetail", orderId: "a-2", token: "secret" }),
    "/login?returnTo=AdminOrderDetail&orderId=a-2");
  for (const returnTo of ["https://example.org", "//outside", "__proto__", "constructor", "Login", "AdminUnknown", ["Profile"]]) {
    assert.deepEqual(afterWebSignIn({ isAdmin: true }, { returnTo }), { name: "AdminDashboard" });
    assert.equal(webHref("Login", { returnTo }), "/login");
  }
});

test("admin search ranks exact labels, uses all words and supports regional terms", () => {
  const entries = [
    { key: "AdminStockHistory", label: "Stock history" },
    { key: "AdminInventory", label: "Stock", group: "Warehouse" },
    { key: "AdminPrices", label: "Price list" },
    { key: "AdminOrders", label: "Orders" },
  ];
  for (const [query, key] of [["  stock ", "AdminInventory"], ["history-STOCK", "AdminStockHistory"],
    ["warehouse sku", "AdminInventory"], ["સ્ટોક", "AdminInventory"], ["भाव", "AdminPrices"],
    ["ભાવ", "AdminPrices"], ["ઓર્ડર", "AdminOrders"], ["ऑर्डर", "AdminOrders"],
    ["stock missing", undefined]]) {
    assert.equal(searchTools(entries, query)[0]?.key, key);
  }
  assert.deepEqual(searchTools(entries, "  "), entries);
});

test("cart distinguishes unquoted delivery, unavailable addresses, free and paid shipping", () => {
  const { cartDeliveryLabel } = require("../src/utils/cartDelivery.js");
  const label = (quote) => cartDeliveryLabel(quote, (amount) => "₹" + amount);
  const confirmed = { checked: true, serviceable: true };
  assert.equal(label({ checked: false, fee: 0 }), "Calculated at checkout");
  assert.equal(label(confirmed), "Calculated at checkout");
  assert.equal(label({ ...confirmed, fee: 0 }), "Free");
  assert.equal(label({ ...confirmed, fee: "30" }), "₹30");
  assert.equal(label({ ...confirmed, serviceable: false, fee: 0 }), "Unavailable");
});

test("UPI displays only matching pending account orders with consistent recipient, currency and amount", () => {
  const { pendingUpiPayment, upiQrPath } = require("../src/utils/webOrderPayment.js");
  const order = {
    _id: "example", totalPrice: 220.50, paymentStatus: "pending", paymentMethod: "YouPI",
    status: "pending_payment", paymentExpiresAt: new Date(2000).toISOString(),
    youpi: { vpa: "shop@example", payeeName: "Example Shop",
      upiUri: "upi://pay?pa=shop%40example&pn=Example%20Shop&am=220.50&cu=INR&tn=example" },
  };
  const check = (changes) => pendingUpiPayment([{ ...order, ...changes }], "example", 1000);
  const payment = check({});
  assert.equal(payment.amount, 220.5);
  assert.equal(payment.uri, order.youpi.upiUri);
  const qr = upiQrPath(payment.uri);
  assert.ok(qr.size > 28 && qr.path.startsWith("M4 4"));
  for (const mismatch of [{ paymentMethod: "Cash on Delivery" }, { status: "cancelled" },
    { paymentStatus: "paid" }, { totalPrice: 100 }, { paymentExpiresAt: "bad" }, { _id: "other" }]) {
    assert.equal(check(mismatch), null);
  }
  assert.equal(pendingUpiPayment([order], "example", 2000), null);
  for (const upiUri of ["https://example.org/", payment.uri + "&pa=other",
    payment.uri.replace("shop%40", "other%40"), payment.uri.replace("INR", "USD")]) {
    assert.equal(check({ youpi: { ...order.youpi, upiUri } }), null);
  }
});
