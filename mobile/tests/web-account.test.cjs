const { test } = require("node:test");
const assert = require("node:assert/strict");
const {
  accountInitials, accountDate, addressLines, addressDraft, changeAddress, orderMatches, orderSections,
} = require("../src/utils/accountDisplay.js");
const { webAddressErrors, webContactErrors } = require("../src/utils/webDelivery.js");

const orders = [
  { _id:"order1", status:"out_for_delivery", products:[{ name:"A2 Desi Cow Ghee", variantLabel:"500 ml" }] },
  { _id:"order2", status:"delivered", invoice:{ number:"INV-56" } },
  { _id:"order3", status:"pending_payment" },
  { _id:"order4", status:"cancelled" },
];
test("account fallbacks and local dates are legible with missing profile data", () => {
  assert.equal(accountInitials("   Meera   Patel "), "MP");
  assert.equal(accountInitials(""), "Z");
  assert.equal(accountDate("invalid"), "");
  assert.match(accountDate("2026-12-31T19:00:00Z"), /2027/);
  assert.deepEqual(addressLines(null), []);
  assert.deepEqual(addressLines({ country: "India" }), []);
});

test("editing an address preserves its extra details but clears an obsolete map pin", () => {
  const saved = { addressType:"Work", houseNumber:" 12 ", line1:"Sample Street", landmark:"Tower",
    postalCode:"382007", city:"Gandhinagar", state:"Gujarat", latitude:23.2, longitude:72.6 };
  const draft = addressDraft(saved);
  assert.deepEqual(addressLines(draft), ["12, Sample Street, Tower", "Gandhinagar, Gujarat, 382007, India"]);
  assert.equal(changeAddress(draft, "landmark", "Library").latitude, 23.2);
  for (const field of ["line1", "city", "state", "postalCode", "country"]) {
    const moved = changeAddress(draft, field, "new");
    assert.equal(moved.latitude, null);
    assert.equal(moved.longitude, null);
    assert.equal(moved.addressType, "Work");
  }
  assert.equal(saved.houseNumber, " 12 ");
});

test("profile and address forms validate their own fields independently", () => {
  assert.deepEqual(webContactErrors({name:"Test",phone:"+91 00000 00000"}, "name"), {});
  assert.deepEqual(Object.keys(webContactErrors({name:"   ",phone:"1"}, "name")), ["name","phone"]);
  const address = {houseNumber:"12",line1:"Sample Street",city:"Gandhinagar",postalCode:"382007"};
  assert.deepEqual(webAddressErrors(address), {});
  assert.deepEqual(Object.keys(webAddressErrors({...address, postalCode:"555"})), ["postalCode"]);
});

test("order filters count pending payment as active and keep the original order", () => {
  const active = orderSections(orders, "active");
  assert.deepEqual(active.counts, { all:4, active:2, delivered:1, cancelled:1 });
  assert.deepEqual(active.visibleOrders, [orders[0],orders[2]]);
  assert.deepEqual(active.historyOrders, [orders[1],orders[3]]);
  assert.deepEqual(orderSections(orders,"delivered").visibleOrders, [orders[1]]);
  assert.deepEqual(orderSections(orders,"cancelled").visibleOrders, [orders[3]]);
  assert.deepEqual(orderSections(orders,"other").visibleOrders, orders);
  assert.deepEqual(orderSections([], "all").visibleOrders, []);
});

test("order search covers products, sizes, order IDs and invoices", () => {
  for (const query of ["ghee 500", "Cow A2", "#ORDER1", " 500 ml "]) {
    assert.deepEqual(orders.filter(item => orderMatches(item, query)), [orders[0]]);
  }
  assert.deepEqual(orders.filter(item => orderMatches(item,"inv-56")), [orders[1]]);
  assert.deepEqual(orders.filter(item => orderMatches(item,"honey")), []);
  assert.deepEqual(orders.filter(item => orderMatches(item," ")), orders);
});
