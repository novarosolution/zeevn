/**
 * Web — only Home/Login/Register are eager (via screenRegistryCore.web).
 * All other routes load on first navigation (smaller FCP/LCP/TBT on phone web).
 */
import { createLazyScreenDevSafe } from "./createLazyScreenDevSafe";

export const ShopScreen = createLazyScreenDevSafe(
  () => require("../screens/ShopScreen").default,
  () => import("../screens/ShopScreen"),
  { screenName: "ShopScreen" }
);
export const CheckoutScreen = createLazyScreenDevSafe(
  () => require("../screens/CheckoutScreen").default,
  () => import("../screens/CheckoutScreen"),
  { screenName: "CheckoutScreen" }
);
export const ProductScreen = createLazyScreenDevSafe(
  () => require("../screens/ProductScreen").default,
  () => import("../screens/ProductScreen"),
  { screenName: "ProductScreen" }
);
export const CartScreen = createLazyScreenDevSafe(
  () => require("../screens/CartScreen").default,
  () => import("../screens/CartScreen"),
  { screenName: "CartScreen" }
);
export const ProfileScreen = createLazyScreenDevSafe(
  () => require("../screens/AccountScreen.web").default,
  () => import("../screens/AccountScreen.web"),
  { screenName: "ProfileScreen" }
);
export const EditProfileScreen = createLazyScreenDevSafe(
  () => require("../screens/AccountScreen.web").default,
  () => import("../screens/AccountScreen.web"),
  { screenName: "EditProfileScreen" }
);
export const OrderConfirmedScreen = createLazyScreenDevSafe(
  () => require("../screens/OrderConfirmedScreen").default,
  () => import("../screens/OrderConfirmedScreen"),
  { screenName: "OrderConfirmedScreen" }
);
export const NotificationsScreen = createLazyScreenDevSafe(
  () => require("../screens/NotificationsScreen").default,
  () => import("../screens/NotificationsScreen"),
  { screenName: "NotificationsScreen" }
);
export const SettingsScreen = createLazyScreenDevSafe(
  () => require("../screens/SettingsScreen").default,
  () => import("../screens/SettingsScreen"),
  { screenName: "SettingsScreen" }
);
export const RedeemRewardsScreen = createLazyScreenDevSafe(
  () => require("../screens/RedeemRewardsScreen").default,
  () => import("../screens/RedeemRewardsScreen"),
  { screenName: "RedeemRewardsScreen" }
);
export const ManageAddressScreen = createLazyScreenDevSafe(
  () => require("../screens/AccountScreen.web").default,
  () => import("../screens/AccountScreen.web"),
  { screenName: "ManageAddressScreen" }
);
export const PickLocationScreen = createLazyScreenDevSafe(
  () => require("../screens/PickLocationScreen").default,
  () => import("../screens/PickLocationScreen"),
  { screenName: "PickLocationScreen" }
);
export const SupportScreen = createLazyScreenDevSafe(
  () => require("../screens/SupportScreen").default,
  () => import("../screens/SupportScreen"),
  { screenName: "SupportScreen" }
);
export const AboutScreen = createLazyScreenDevSafe(
  () => require("../screens/AboutScreen").default,
  () => import("../screens/AboutScreen"),
  { screenName: "AboutScreen" }
);
export const LegalDocumentScreen = createLazyScreenDevSafe(
  () => require("../screens/LegalDocumentScreen.web").default,
  () => import("../screens/LegalDocumentScreen.web"),
  { screenName: "LegalDocumentScreen" }
);
export const MyOrdersScreen = createLazyScreenDevSafe(
  () => require("../screens/MyOrdersScreen").default,
  () => import("../screens/MyOrdersScreen"),
  { screenName: "MyOrdersScreen" }
);
export const DeliveryDashboardScreen = createLazyScreenDevSafe(
  () => require("../screens/DeliveryDashboardScreen").default,
  () => import("../screens/DeliveryDashboardScreen"),
  { screenName: "DeliveryDashboardScreen" }
);
export * from "./adminLazyScreens";
export const YoupiCheckoutScreen = createLazyScreenDevSafe(
  () => require("../screens/YoupiCheckoutScreen.web").default,
  () => import("../screens/YoupiCheckoutScreen.web"),
  { screenName: "YoupiCheckoutScreen" }
);
