import React from "react";
import { useTheme } from "../context/ThemeContext";
import SessionExpiredBanner from "./SessionExpiredBanner";
import StorePagePanel from "./kankreg/StorePagePanel";
import { pageLabel, signInParams } from "../navigation/webPaths";
import LoginScreen from "../screens/LoginScreen";
import { isLocalWebPreview } from "../services/productService";

const customerPages = new Set(["Profile", "EditProfile", "MyOrders", "ManageAddress"]);

const details = {
  PickLocation: ["Delivery location", "Sign in to manage your delivery addresses."],
  RedeemRewards: ["Your rewards", "Sign in to check your balance and see which rewards you can redeem."],
  Notifications: ["Your notifications", "Sign in to see updates about your orders and your account."],
  Support: ["How can we help?", "Sign in to start a support request or read replies from the Zeevan team."],
  Settings: ["Account settings", "Sign in to manage your account preferences."],
  DeliveryDashboard: ["Delivery dashboard", "Sign in with your delivery partner account to see assigned orders."],
  OrderConfirmed: ["Order details", "Sign in to see the latest status of your orders."],
  YoupiCheckout: ["Check payment status", "Sign in to review your orders before continuing a payment."],
};

export default function WebAccountGate({ route, navigation, denied }) {
  const { colors } = useTheme();
  const admin = route.name.startsWith("Admin");
  const [title, description] = details[route.name] || [pageLabel(route.name), "Sign in with a Zeevan administrator account to open this page."];
  const params = signInParams(route.name, route.params);
  if (__DEV__ && !denied && customerPages.has(route.name) && route.params?.preview === "account" && isLocalWebPreview()) {
    const Preview = require("./account/AccountPreview.web").default;
    return <Preview route={route} navigation={navigation} />;
  }
  if (!denied && (route.name === "Checkout" || customerPages.has(route.name))) {
    return (
      <>
        <SessionExpiredBanner onSignIn={() => navigation.navigate("Login", params)} />
        <LoginScreen navigation={navigation} route={{ ...route, params }} />
      </>
    );
  }
  const actions = denied
    ? [{ name: "Profile", text: "My account" }, { name: "Home", text: "Go home" }]
    : [{ name: "Login", text: "Sign in", params },
       ...(admin || route.name === "DeliveryDashboard" ? [] : [{ name: "Register", text: "Create account", params }]),
       { name: "Home", text: "Go home" }];
  return (
    <div style={{ flex: 1, minHeight: 0, overflowY: "auto", background: colors.background }}>
      {!denied && <SessionExpiredBanner onSignIn={() => navigation.navigate("Login", params)} />}
      <div className="zv-gate" data-admin={admin}>
        <StorePagePanel kind="account" navigation={navigation} icon={admin ? "shield-checkmark-outline" : "person-outline"}
          label={admin ? "Zeevan admin" : "Zeevan"} title={denied ? "Access restricted" : title}
          description={denied ? "Your account does not have access to this page." : description}
          actions={actions} />
      </div>
    </div>
  );
}
