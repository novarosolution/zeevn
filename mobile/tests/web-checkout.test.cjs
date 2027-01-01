const assert = require("node:assert/strict");
const { test } = require("node:test");
const { webDeliveryErrors } = require("../src/utils/webDelivery.js");
const { calculateCartBill, cartDeliveryLabel } = require("../src/utils/cartDelivery.js");
const { afterWebSignIn, signInParams, webHref } = require("../src/navigation/webPaths.js");

const address = {
  fullName: "Test Shopper", phone: "+91 00000 00000", houseNumber: "12",
  line1: "Test Street", city: "Gandhinagar", postalCode: "382010",
};

test("checkout sign-in and account creation preserve only the return destination", () => {
  const params = signInParams("Checkout", { token: "secret", payment: "cash", preview: "checkout" });
  assert.equal(webHref("Login", params), "/login?returnTo=Checkout");
  assert.equal(webHref("Register", params), "/register?returnTo=Checkout");
  assert.deepEqual(afterWebSignIn({}, params), { name: "Checkout" });
});

test("delivery checks required fields in display order and allows optional details to be blank", () => {
  assert.deepEqual(Object.keys(webDeliveryErrors({ fullName: " " })),
    ["fullName", "phone", "houseNumber", "line1", "city", "postalCode"]);
  assert.deepEqual(webDeliveryErrors(address), {});
  assert.deepEqual(webDeliveryErrors({ ...address, country: "India", phone: "0000000000" }), {});
  assert.deepEqual(Object.keys(webDeliveryErrors({ ...address, postalCode: "12abc3", phone: "123" })),
    ["phone", "postalCode"]);
  assert.deepEqual(webDeliveryErrors({ ...address, country: "UK", phone: "+44 0000 000000", postalCode: "AB1 2CD" }), {});
});

test("the amount follows delivery and coupon changes without treating a pending fee as free", () => {
  const coupon = { code: "TEST", discountAmount: 100 };
  const quote = { checked: true, serviceable: true, fee: 35 };
  assert.equal(calculateCartBill(0, 0).total, 0);
  assert.equal(calculateCartBill(1500, 2).total, 1501.2);
  assert.deepEqual(calculateCartBill(1500, 2, quote, coupon), {
    subtotal: 1500, platformFee: 1.2, discount: 100, deliveryFee: 35, total: 1436.2, code: "TEST",
  });
  assert.equal(calculateCartBill(1500, 2, { ...quote, checked: false }).deliveryFee, 0);
  assert.equal(calculateCartBill(1500, 2, { ...quote, serviceable: false }).deliveryFee, 0);
  assert.equal(cartDeliveryLabel({ checked: false }, String, "Pending"), "Pending");
  assert.equal(cartDeliveryLabel({ ...quote, fee: 0 }, String), "Free");
});
