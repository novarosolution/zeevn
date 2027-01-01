import React, { useState } from "react";
import { useCart } from "../../context/CartContext";
import { LOCAL_DEMO_PRODUCTS } from "../../content/localDemoProducts";
import { productToCartLine } from "../../utils/productCart";
import { calculateCartBill } from "../../utils/cartDelivery";
import { getStoreRules, PAY_ONLINE } from "../../utils/storeRules";
import WebCheckout from "./WebCheckout.web";

// This local-only view has no account, location, coupon, order or payment service handlers.
const example = [LOCAL_DEMO_PRODUCTS[0], LOCAL_DEMO_PRODUCTS[3]]
  .map(product => ({ ...productToCartLine(product), quantity: 1 }));
const sampleAddress = {
  fullName: "Demo Shopper", phone: "0000000000", houseNumber: "12", line1: "Sample Street",
  addressType: "Home", city: "Gandhinagar", postalCode: "382010", country: "India",
};

export default function WebCheckoutPreview({ navigation }) {
  const { cartItems } = useCart();
  const items = cartItems.length && cartItems.every(item => item.isLocalDemo) ? cartItems : example;
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.price, 0);
  const [form, setForm] = useState({ addressType: "Home" });
  const [payment, setPayment] = useState(PAY_ONLINE);
  const back = () => navigation.navigate("Cart", { preview: undefined });
  return (
    <WebCheckout preview items={items} form={form}
      onChange={(name, value) => setForm(previous => ({ ...previous, [name]: value }))}
      onSample={() => setForm({ ...sampleAddress })} onBack={back}
      delivery={{ checked: false }} bill={calculateCartBill(subtotal, items.length)}
      rules={getStoreRules(null, subtotal)} payment={payment} onPayment={setPayment} />
  );
}
