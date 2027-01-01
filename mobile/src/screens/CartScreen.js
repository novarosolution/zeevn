import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { Platform, StyleSheet } from "react-native";
import CustomerScreenShell from "../components/CustomerScreenShell";
import { layout } from "../theme/tokens";
import { isLocalWebPreview } from "../services/productService";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useOrderCelebration } from "../context/OrderCelebrationContext";
import {
  createOrderRequest,
  validateCouponRequest} from "../services/orderService";
import { checkDeliveryServiceability } from "../services/deliveryService";
import { getCurrentAddressFromGPS, validDeliveryCoord, validMapCoord } from "../services/locationService";
import { useDeliveryLocation } from "../context/DeliveryLocationContext";
import { openPickLocation, usePickedPlace } from "../navigation/pickLocationNav";
import { useTheme } from "../context/ThemeContext";
import { formatINR } from "../utils/currency";
import { calculateCartBill } from "../utils/cartDelivery";
import { CART_ADDRESS, CART_UI } from "../content/appContent";
import { DELIVERY_NOT_POSSIBLE } from "../content/storefrontContent";
import useStoreInfo, { refreshStoreInfo } from "../hooks/useStoreInfo";
import { friendlyOrderError, getStoreRules, isStoreRuleError, pickPaymentMethod } from "../utils/storeRules";
import KankregScrollPage from "../components/kankreg/KankregScrollPage";
import {
  getPublicRazorpayKeyId,
  loadRazorpayWebSdk,
  openRazorpayCheckout,
  openYoupiCheckout,
  verifyOrderPayment} from "../services/paymentService";
import KankregCartCouponStrip from "../components/kankreg/KankregCartCouponStrip";
import { StoreCart } from "../components/store/entry";

/** Same required fields as ManageAddressScreen save. */
function getProfileAddressCompletion(defaultAddress) {
  const a = defaultAddress && typeof defaultAddress === "object" ? defaultAddress : {};
  const houseNumber = String(a.houseNumber || "").trim();
  const line1 = String(a.line1 || "").trim();
  const city = String(a.city || "").trim();
  const postalCode = String(a.postalCode || "").trim();
  const complete = Boolean(line1 && city && postalCode);
  const any = Boolean(houseNumber || line1 || city || postalCode);
  return { complete, partial: any && !complete };
}

export default function CartScreen(props) {
  if (__DEV__ && Platform.OS === "web" && props.route?.name === "Cart" &&
      props.route.params?.preview === "checkout" && isLocalWebPreview()) {
    const Preview = require("../components/checkout/WebCheckoutPreview.web").default;
    return <Preview navigation={props.navigation} />;
  }
  return <CartFlow {...props} />;
}

function CartFlow({ navigation, route }) {
  const { cartItems, totalAmount, totalItems, isCartSyncing, addToCart, removeFromCart, removeLineFromCart, clearCart } = useCart();
  const { isAuthenticated, token, user } = useAuth();
  const { applyPlace, snippet: confirmedPlace } = useDeliveryLocation();
  const { showOrderConfirmed } = useOrderCelebration();
  const { toastSuccess } = useToast();
  const isCheckoutFlow = route?.name === "Checkout" || route?.params?.flow === "checkout";
  const isNativeApp = Platform.OS !== "web";
  const isCartBagView = !isCheckoutFlow;
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [addressType, setAddressType] = useState("Home");
  const [houseNumber, setHouseNumber] = useState("");
  const [line1, setLine1] = useState("");
  const [landmark, setLandmark] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("");
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  /** One reference per checkout attempt: a double-tap or a retry after a lost reply can't create a second order. */
  const orderClientRef = useRef(null);
  const placingRef = useRef(false);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);
  const [couponError, setCouponError] = useState("");
  const couponRequest = useRef(0);
  /** `"Razorpay"` | `"Cash on Delivery"` — must match backend `Order.paymentMethod`. */
  const [paymentMethod, setPaymentMethod] = useState("Razorpay");
  const [fieldErrors, setFieldErrors] = useState({});
  const [deliveryQuote, setDeliveryQuote] = useState({
    serviceable: true,
    fee: 0,
    zoneName: "",
    checked: false,
  });

  /** The shop's own rules (paused / closed hours, minimum order, payment switches) — the API still has the last word. */
  const storeInfo = useStoreInfo();
  const storeRules = useMemo(() => getStoreRules(storeInfo, totalAmount), [storeInfo, totalAmount]);
  /** Why the order can't go through right now (`"closed" | "min" | "pay"`), or `null`. Disables the main button. */
  const demoBag = cartItems.some((item) => item.isLocalDemo);
  const storeBlocked = demoBag || Boolean(storeRules.blockedBy);
  /** The shopper's pick, unless the shop has switched it off (or cash is over its limit) — then the method that still works. */
  const activePayment = pickPaymentMethod(paymentMethod, storeRules);

  useEffect(() => {
    setFullName(user?.name || "");
    setPhone(user?.phone || "");
    setAddressType(user?.defaultAddress?.addressType || "Home");
    setHouseNumber(user?.defaultAddress?.houseNumber || "");
    setLine1(user?.defaultAddress?.line1 || "");
    setLandmark(user?.defaultAddress?.landmark || "");
    setCity(user?.defaultAddress?.city || "");
    setPostalCode(user?.defaultAddress?.postalCode || "");
    setCountry(user?.defaultAddress?.country || "");
    setLatitude(validMapCoord(user?.defaultAddress?.latitude) ? Number(user.defaultAddress.latitude) : null);
    setLongitude(validMapCoord(user?.defaultAddress?.longitude) ? Number(user.defaultAddress.longitude) : null);
  }, [user]);

  /** A shopper with no saved address has still told us where they are (the spot confirmed on first launch): start the form there. */
  useEffect(() => {
    const saved = user?.defaultAddress;
    if (!confirmedPlace || saved?.line1 || saved?.city || saved?.postalCode) return;
    setLine1((prev) => prev || confirmedPlace.line1 || "");
    setCity((prev) => prev || confirmedPlace.city || "");
    setPostalCode((prev) => prev || confirmedPlace.postalCode || "");
    setCountry((prev) => prev || confirmedPlace.country || "");
    if (validDeliveryCoord(confirmedPlace.latitude, confirmedPlace.longitude)) {
      setLatitude((prev) => prev ?? Number(confirmedPlace.latitude));
      setLongitude((prev) => prev ?? Number(confirmedPlace.longitude));
    }
  }, [confirmedPlace, user?.defaultAddress]);

  // Coupons are quoted for a particular subtotal. Ignore a stale reply if the bag changes.
  useEffect(() => {
    couponRequest.current += 1;
    setAppliedCoupon(null);
    setCouponError("");
    setCheckingCoupon(false);
  }, [totalAmount, token]);

  const applyCoupon = useCallback(async (code) => {
    const normalized = String(code || "").trim().toUpperCase();
    if (!normalized || !token || !totalAmount || demoBag) return;
    const request = ++couponRequest.current;
    setError("");
    setCouponError("");
    setCheckingCoupon(true);
    setCouponCode(normalized);
    try {
      const result = await validateCouponRequest(token, normalized, totalAmount);
      if (request !== couponRequest.current) return;
      setAppliedCoupon(result.coupon || null);
      toastSuccess(result.message || "Coupon applied.", { title: "Coupon applied" });
    } catch (err) {
      if (request !== couponRequest.current) return;
      setAppliedCoupon(null);
      const message = err.message || "Unable to apply coupon.";
      if (Platform.OS === "web" && isCheckoutFlow) setCouponError(message);
      else setError(message);
    } finally {
      if (request === couponRequest.current) setCheckingCoupon(false);
    }
  }, [token, totalAmount, demoBag, toastSuccess, isCheckoutFlow]);

  useFocusEffect(
    useCallback(() => {
      const code = route?.params?.prefillCoupon;
      if (!code || !isAuthenticated || !token || !totalAmount || demoBag) return;
      navigation.setParams({ prefillCoupon: undefined });
      applyCoupon(code);
    }, [route?.params?.prefillCoupon, isAuthenticated, token, totalAmount, demoBag, navigation, applyCoupon])
  );

  const { colors: c } = useTheme();
  const profileAddress = useMemo(() => getProfileAddressCompletion(user?.defaultAddress), [user?.defaultAddress]);

  /** Delivery quote for the typed pincode / city. Declared before the guest early return so hook order stays stable. */
  useEffect(() => {
    const pin = String(postalCode || "").replace(/\D/g, "");
    const cityName = String(city || "").trim();
    const hasPoint = validDeliveryCoord(latitude, longitude);
    if (demoBag || !totalAmount || (pin.length < 6 && !cityName && !hasPoint)) {
      setDeliveryQuote({ serviceable: true, fee: 0, zoneName: "", checked: false });
      return undefined;
    }
    setDeliveryQuote({ checked: false, serviceable: true, fee: 0, pending: true });
    let cancelled = false;
    const timer = setTimeout(() => {
      checkDeliveryServiceability({
        postalCode: pin,
        city: cityName,
        itemsTotal: totalAmount,
        latitude,
        longitude,
      })
        .then((res) => {
          if (cancelled) return;
          setDeliveryQuote({
            serviceable: Boolean(res?.serviceable),
            fee: Number(res?.fee || 0),
            freeAbove: Number(res?.freeAbove || 0),
            zoneName: res?.zoneName || "",
            checked: !res?.serviceable || (res?.fee != null && Number.isFinite(Number(res.fee)) && Number(res.fee) >= 0),
            etaMinutesMin: res?.etaMinutesMin,
            etaMinutesMax: res?.etaMinutesMax,
            etaLabel: res?.etaLabel || "",
            distanceLabel: res?.distanceLabel || "",
            message: res?.message || "",
          });
        })
        .catch(() => {
          if (cancelled) return;
          setDeliveryQuote({ serviceable: true, fee: 0, zoneName: "", checked: false });
        });
    }, 280);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [postalCode, city, totalAmount, latitude, longitude, demoBag]);

  usePickedPlace(route, navigation, (place) => {
    if (place.line1) {
      setLine1(place.line1);
      setHouseNumber((prev) => prev.trim() ? prev : String(place.line1).split(",")[0].slice(0, 32));
    }
    if (place.city) setCity(place.city);
    if (place.postalCode) setPostalCode(place.postalCode);
    if (place.country) setCountry(place.country);
    if (validMapCoord(place.latitude)) setLatitude(Number(place.latitude));
    if (validMapCoord(place.longitude)) setLongitude(Number(place.longitude));
    applyPlace(place);
    toastSuccess("Place set — review the address, then place the order.", { title: "New place" });
  });

  /** Guest can browse the bag; only checkout needs sign-in. */
  if (!isAuthenticated && isCheckoutFlow) {
    if (isNativeApp) {
      return <StoreCart mode="gate" navigation={navigation} />;
    }
    const WebAccountGate = require("../components/WebAccountGate.web").default;
    return <WebAccountGate navigation={navigation} route={{ name: "Checkout" }} />;
  }

  const validateAddress = () => {
    const nextErrors = {
      fullName: fullName.trim() ? "" : "Full name is required.",
      phone: phone.trim() ? "" : "Mobile number is required.",
      houseNumber: houseNumber.trim() ? "" : "House / flat number is required.",
      line1: line1.trim() ? "" : "Street / area is required.",
      city: city.trim() ? "" : "City is required.",
      postalCode: postalCode.trim() ? "" : "Pincode is required.",
    };
    setFieldErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) {
      setError("Please complete the required delivery fields.");
      return false;
    }
    setError("");
    return true;
  };

  const handleUseSavedAddress = () => {
    const a = user?.defaultAddress;
    if (!a) return;
    setAddressType(a.addressType || "Home");
    setHouseNumber(a.houseNumber || "");
    setLine1(a.line1 || "");
    setLandmark(a.landmark || "");
    setCity(a.city || "");
    setPostalCode(a.postalCode || "");
    setCountry(a.country || "India");
    setLatitude(validMapCoord(a.latitude) ? Number(a.latitude) : null);
    setLongitude(validMapCoord(a.longitude) ? Number(a.longitude) : null);
    setFieldErrors({});
    toastSuccess("Saved address applied.", { title: "Address loaded" });
  };

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0 || storeBlocked || placingRef.current) {
      return;
    }

    if (!validateAddress()) {
      return;
    }

    if (deliveryBlocked) {
      setError(deliveryQuote.message || DELIVERY_NOT_POSSIBLE);
      return;
    }

    try {
      placingRef.current = true;
      setIsPlacingOrder(true);
      setError("");
      if (!orderClientRef.current) {
        orderClientRef.current = `order-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      }

      const created = await createOrderRequest(token, {
        clientRef: orderClientRef.current,
        products: cartItems.map((item) => ({
          product: item.id,
          id: item.id,
          name: item.name,
          price: item.price,
          image: item.image || "",
          quantity: item.quantity,
          variantLabel: item.variantLabel || ""})),
        shippingAddress: {
          fullName: fullName.trim(),
          phone: phone.trim(),
          addressType: addressType || "Home",
          houseNumber: houseNumber.trim(),
          line1: line1.trim(),
          landmark: landmark.trim(),
          city: city.trim(),
          postalCode: postalCode.trim(),
          country: country.trim() || "India",
          latitude,
          longitude,
          note: note.trim()},
        paymentMethod: activePayment,
        couponCode: appliedCoupon?.code || ""});
      // The server answered: the next checkout is a new order.
      orderClientRef.current = null;

      if (activePayment === "Cash on Delivery") {
        clearCart();
        showOrderConfirmed(created);
        return;
      }

      const orderId = created?._id || created?.id;
      if (!orderId) {
        throw new Error("Order created but response was incomplete. Check My Orders.");
      }

      if (created?.youpi?.upiUri || created?.youpi?.vpa || created?.youpi?.checkoutUrl) {
        openYoupiCheckout(created);
        return;
      }

      const keyId = created?.razorpayKeyId || getPublicRazorpayKeyId();
      if (Platform.OS === "web") {
        await loadRazorpayWebSdk();
      }

      const checkout = await openRazorpayCheckout({
        order: created,
        razorpayKeyId: keyId,
        user,
        themeColor: c.primary});

      if (checkout.status === "success" && checkout.payload) {
        const p = checkout.payload;
        const verified = await verifyOrderPayment(token, orderId, {
          razorpay_order_id: p.razorpay_order_id,
          razorpay_payment_id: p.razorpay_payment_id,
          razorpay_signature: p.razorpay_signature});
        clearCart();
        showOrderConfirmed(verified || created);
        return;
      }

      if (checkout.status === "fallback") {
        toastSuccess("Finish payment to confirm your order—then check My Orders.", { title: "Almost done" });
      } else {
        toastSuccess("Resume payment from My Orders within 30 minutes.", { title: "Payment pending" });
      }
      navigation.navigate("MyOrders");
    } catch (err) {
      if (isStoreRuleError(err)) {
        // The shop's rules changed since we last looked: re-read them (the notices and disabled buttons catch up) and
        // explain the refusal with figures that agree with the server's.
        const fresh = await refreshStoreInfo({ force: true });
        setError(friendlyOrderError(err, { rules: getStoreRules(fresh, totalAmount), paymentMethod: activePayment }));
      } else {
        setError(err.message || "Unable to place order.");
      }
    } finally {
      placingRef.current = false;
      setIsPlacingOrder(false);
    }
  };

  const handleApplyCoupon = () => applyCoupon(couponCode);
  const handleCouponChange = (code) => {
    couponRequest.current += 1;
    setCheckingCoupon(false);
    setCouponError("");
    setAppliedCoupon(null);
    setCouponCode(code);
  };

  const bill = calculateCartBill(totalAmount, cartItems.length, deliveryQuote, appliedCoupon);
  const { deliveryFee, platformFee, discount: discountAmount, total: payableAmount } = bill;
  const deliveryBlocked = deliveryQuote.checked && !deliveryQuote.serviceable;
  const deliveryHint = deliveryBlocked
    ? deliveryQuote.message || DELIVERY_NOT_POSSIBLE
    : deliveryQuote.checked
      ? [
          deliveryQuote.etaLabel,
          deliveryQuote.distanceLabel,
          deliveryQuote.fee === 0 && deliveryQuote.zoneName
            ? `${deliveryQuote.zoneName} · Free delivery`
            : deliveryQuote.zoneName,
        ]
          .filter(Boolean)
          .join(" · ")
      : "";
  const isRazorpayMethod = activePayment === "Razorpay";
  /** While the shop's rules stop the order, the web buttons say why ("Closed right now", "Add ₹120 more") instead of their usual label. */
  const primaryCtaLabel = demoBag ? "Demo only" : storeBlocked
    ? storeRules.dockNote
    : isCartBagView
      ? isAuthenticated
        ? CART_UI.checkoutCtaArrow
        : CART_UI.loginCta
      : isRazorpayMethod
        ? `${CART_UI.payCta} · ${formatINR(payableAmount)}`
        : CART_UI.placeOrderCta;

  const handlePrimaryCta = () => {
    if (demoBag || checkingCoupon) return;
    if (isCartBagView) {
      if (!isAuthenticated) {
        navigation.navigate("Login", { returnTo: "Checkout" });
        return;
      }
      navigation.navigate("Checkout", appliedCoupon?.code ? { prefillCoupon: appliedCoupon.code } : undefined);
      return;
    }
    handlePlaceOrder();
  };

  const appliedCouponText = appliedCoupon
    ? `−${formatINR(appliedCoupon.discountAmount || 0)}`
    : "";

  const fillCartFromPlace = async (address) => {
    if (address.line1) setLine1(address.line1);
    if (address.city) setCity(address.city);
    if (address.postalCode) setPostalCode(address.postalCode);
    if (address.country) setCountry(address.country);
    if (!houseNumber.trim() && address.line1) {
      setHouseNumber(String(address.line1).split(",")[0].slice(0, 32));
    }
    if (validMapCoord(address.latitude)) setLatitude(Number(address.latitude));
    if (validMapCoord(address.longitude)) setLongitude(Number(address.longitude));
    await applyPlace(address);
  };

  const handleUseCurrentLocation = async () => {
    try {
      setIsDetectingLocation(true);
      setError("");
      const address = await getCurrentAddressFromGPS();
      await fillCartFromPlace(address);
      toastSuccess(CART_ADDRESS.gpsFillSuccess, { title: "Location added" });
    } catch (err) {
      setError(err.message || "Unable to get current location.");
    } finally {
      setIsDetectingLocation(false);
    }
  };

  const openMap = () =>
    openPickLocation(navigation, {
      latitude,
      longitude,
      returnTo: isCheckoutFlow ? "Checkout" : "Cart",
    });

  const formSetters = {
    fullName: setFullName,
    phone: setPhone,
    addressType: setAddressType,
    houseNumber: setHouseNumber,
    line1: setLine1,
    landmark: setLandmark,
    city: setCity,
    postalCode: setPostalCode,
    country: setCountry,
    note: setNote,
  };
  const form = { fullName, phone, addressType, houseNumber, line1, landmark, city, postalCode, country, note };
  if (isNativeApp) {
    return (
      <StoreCart
        mode={isCheckoutFlow ? "checkout" : "bag"}
        navigation={navigation}
        isAuthenticated={isAuthenticated}
        items={cartItems}
        totalItems={totalItems}
        onIncrease={(item) => addToCart(item)}
        onDecrease={(item) => removeFromCart(item.id, item.variantLabel)}
        onRemove={(item) => removeLineFromCart(item.id, item.variantLabel)}
        coupon={{
          code: couponCode,
          onChange: handleCouponChange,
          onApply: handleApplyCoupon,
          appliedText: appliedCouponText,
        }}
        bill={{
          subtotal: totalAmount,
          deliveryFee,
          deliveryBlocked,
          deliveryHint,
          /** The area's own free-delivery rule once the address is known (0 = never charged); `null` until then. */
          freeAbove: deliveryQuote.checked && deliveryQuote.serviceable ? Number(deliveryQuote.freeAbove || 0) : null,
          platformFee,
          discount: discountAmount,
          total: payableAmount,
        }}
        form={form}
        onFormChange={(key, value) => formSetters[key]?.(value)}
        fieldErrors={fieldErrors}
        error={error}
        onDismissError={() => setError("")}
        detectingLocation={isDetectingLocation}
        onUseGps={handleUseCurrentLocation}
        onOpenMap={openMap}
        hasSavedAddress={profileAddress.complete}
        onUseSaved={handleUseSavedAddress}
        paymentMethod={activePayment}
        onPaymentChange={setPaymentMethod}
        placing={isPlacingOrder}
        ctaDisabled={cartItems.length === 0 || deliveryBlocked || storeBlocked}
        rules={storeRules}
        onPrimary={handlePrimaryCta}
      />
    );
  }

  if (isCartSyncing && !cartItems.length) {
    const AuthGateShell = require("../components/AuthGateShell").default;
    return <AuthGateShell navigation={navigation} />;
  }

  const coupon = isCartBagView && isAuthenticated && !demoBag ? (
    <KankregCartCouponStrip
      value={couponCode}
      onChangeText={handleCouponChange}
      onApply={handleApplyCoupon}
      appliedLabel={appliedCouponText}
      busy={checkingCoupon}
    />
  ) : null;

  if (isCartBagView || cartItems.length === 0) {
    const WebShoppingBag = require("../components/kankreg/WebShoppingBag.web").default;
    return (
      <CustomerScreenShell style={styles.screen}>
        <KankregScrollPage scrollVariant="inner" style={styles.scrollFill} keyboardShouldPersistTaps="handled">
          <WebShoppingBag navigation={navigation} demo={demoBag} rules={storeRules}
            delivery={deliveryQuote} deliveryHint={deliveryHint} platformFee={platformFee}
            discount={discountAmount} discountCode={appliedCoupon?.code} total={payableAmount}
            coupon={coupon} error={error} disabled={isCartSyncing || checkingCoupon || storeBlocked}
            cta={primaryCtaLabel} onCheckout={handlePrimaryCta} />
        </KankregScrollPage>
      </CustomerScreenShell>
    );
  }

  const WebCheckout = require("../components/checkout/WebCheckout.web").default;
  return (
    <WebCheckout items={cartItems} form={form}
      onChange={(key, value) => {
        formSetters[key]?.(value);
        if (["line1", "city", "postalCode", "country"].includes(key)) {
          // A pin from the previous address must not override the shopper's edit.
          setLatitude(null);
          setLongitude(null);
        }
      }}
      location={{
        saved: profileAddress.complete, onSaved: handleUseSavedAddress, busy: isDetectingLocation,
        onGps: handleUseCurrentLocation, onMap: openMap,
      }}
      bill={bill} delivery={deliveryQuote} deliveryHint={deliveryHint} rules={storeRules} demoBag={demoBag}
      coupon={!demoBag && {
        value: couponCode, onChange: handleCouponChange, onApply: handleApplyCoupon,
        applied: appliedCoupon, busy: checkingCoupon, error: couponError,
      }}
      payment={activePayment} onPayment={setPaymentMethod}
      error={error} onClearError={() => setError("")}
      disabled={storeBlocked} busy={isCartSyncing || checkingCoupon || deliveryQuote.pending} placing={isPlacingOrder}
      cta={primaryCtaLabel} onOrder={handlePrimaryCta} onBack={() => navigation.navigate("Cart", {})}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, width: "100%", alignSelf: "center", maxWidth: layout.maxContentWidth + 96 },
  scrollFill: { flex: 1, minHeight: 0, width: "100%" },
});
