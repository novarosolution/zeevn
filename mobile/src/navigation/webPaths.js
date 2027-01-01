// Keep React Navigation, browser links and sign-in destinations in sync.
export const WEB_PATHS = Object.freeze({
  Home: "",
  Shop: "shop",
  About: "about",
  Privacy: "privacy",
  Terms: "terms",
  Product: "product/:productId",
  Cart: "cart",
  Checkout: "checkout",
  YoupiCheckout: "pay",
  RedeemRewards: "rewards",
  Login: "login",
  Register: "register",
  Profile: "profile",
  EditProfile: "profile/edit",
  MyOrders: "orders",
  OrderConfirmed: "order-confirmed",
  Notifications: "notifications",
  Settings: "settings",
  ManageAddress: "address",
  PickLocation: "address/map",
  Support: "support",
  DeliveryDashboard: "delivery/dashboard",
  AdminDashboard: "admin",
  AdminShopDesk: "admin/desk",
  AdminOrders: "admin/orders",
  AdminCounter: "admin/counter",
  AdminOrderDetail: "admin/orders/:orderId",
  AdminReturns: "admin/returns",
  AdminReturnDetail: "admin/returns/:returnId",
  AdminDispatch: "admin/dispatch",
  AdminRiders: "admin/riders",
  AdminRiderMap: "admin/rider-map",
  AdminCash: "admin/cash",
  AdminRiderMessages: "admin/rider-messages",
  AdminRiderPerformance: "admin/rider-performance",
  AdminDelivery: "admin/delivery",
  AdminProducts: "admin/products",
  AdminPrices: "admin/prices",
  AdminCategories: "admin/categories",
  AdminAddProduct: "admin/products/new",
  AdminInventory: "admin/inventory",
  AdminStockIn: "admin/stock-in",
  AdminTransfers: "admin/transfers",
  AdminStockOut: "admin/stock-out",
  AdminSuppliers: "admin/suppliers",
  AdminCycleCount: "admin/cycle-count",
  AdminOffline: "admin/offline",
  AdminStoreSelling: "admin/store-selling",
  AdminReorders: "admin/reorders",
  AdminClosing: "admin/closing",
  AdminStockReport: "admin/stock-report",
  AdminStockHistory: "admin/stock-history",
  AdminAnalytics: "admin/analytics",
  AdminHomeView: "admin/store",
  AdminHomeSections: "admin/home-sections",
  AdminCoupons: "admin/coupons",
  AdminRewards: "admin/rewards",
  AdminFaqs: "admin/faqs",
  AdminNotifications: "admin/notify",
  AdminCustomers: "admin/customers",
  AdminDeletions: "admin/deletions",
  AdminUsers: "admin/users",
  AdminSupport: "admin/support",
  AdminHealth: "admin/health",
  AdminLogs: "admin/logs",
  AdminHelp: "admin/help",
  AdminSettings: "admin/settings",
});

export const ACCOUNT_LINKS = [
  ["Profile", "My account", "person-outline"],
  ["MyOrders", "Orders", "receipt-outline"],
  ["ManageAddress", "Addresses", "location-outline"],
  ["RedeemRewards", "Rewards", "gift-outline"],
  ["Notifications", "Notifications", "notifications-outline"],
  ["Settings", "Settings", "settings-outline"],
  ["Support", "Support", "help-circle-outline"],
];

const accountPages = new Set([...ACCOUNT_LINKS.map(([name]) => name), "EditProfile", "Checkout"]);

export function pageLabel(name) {
  const titles = {
    Login: "Sign in", Register: "Create account", Profile: "My account", MyOrders: "My orders",
    EditProfile: "Edit profile", ManageAddress: "Addresses", PickLocation: "Delivery location",
    RedeemRewards: "Rewards", DeliveryDashboard: "Delivery dashboard", YoupiCheckout: "Payment",
    OrderConfirmed: "Order confirmation", AdminDashboard: "Dashboard",
  };
  if (!Object.hasOwn(WEB_PATHS, name)) return "Zeevan";
  return titles[name] || name.replace(/^Admin/, "").replace(/([a-z])([A-Z])/g, "$1 $2");
}

export function webHref(name, params = {}) {
  if (!Object.hasOwn(WEB_PATHS, name)) return "/";
  let path = WEB_PATHS[name];
  for (const part of path.match(/:[a-zA-Z]+/g) || []) {
    const id = params[part.slice(1)];
    if (!id) return "/";
    path = path.replace(part, encodeURIComponent(id));
  }
  const query = [];
  if (name === "Login" || name === "Register") {
    const safe = signInParams(params.returnTo, params);
    if (safe) {
      for (const [key, value] of Object.entries(safe)) query.push(key + "=" + encodeURIComponent(value));
    }
  }
  if (name === "Shop") {
    for (const key of ["pill", "category", "q"]) {
      if (params[key]) query.push(key + "=" + encodeURIComponent(params[key]));
    }
  }
  return "/" + path + (query.length ? "?" + query.join("&") : "");
}

// Never copy untrusted route params, payment details or arbitrary URLs through sign-in.
export function signInParams(name, params = {}) {
  if (typeof name !== "string" || !Object.hasOwn(WEB_PATHS, name)) return undefined;
  if (name === "PickLocation") return { returnTo: "ManageAddress" };
  if (name === "OrderConfirmed" || name === "YoupiCheckout") return { returnTo: "MyOrders" };
  if (accountPages.has(name) || name === "DeliveryDashboard") return { returnTo: name };
  if (!name.startsWith("Admin")) return undefined;
  const key = name === "AdminOrderDetail" ? "orderId" : name === "AdminReturnDetail" ? "returnId" : null;
  if (!key) return { returnTo: name };
  const id = params[key];
  return typeof id === "string" && /^[a-z0-9_-]{1,80}$/i.test(id)
    ? { returnTo: name, [key]: id }
    : { returnTo: key === "orderId" ? "AdminOrders" : "AdminReturns" };
}

export function afterWebSignIn(user, params) {
  const destination = signInParams(params?.returnTo, params);
  const fallback = { name: user?.isAdmin ? "AdminDashboard" : "Home" };
  if (!destination) return fallback;
  const { returnTo, ...ids } = destination;
  if (returnTo.startsWith("Admin") && !user?.isAdmin) return fallback;
  if (returnTo === "DeliveryDashboard" && !user?.isDeliveryPartner) return fallback;
  return Object.keys(ids).length ? { name: returnTo, params: ids } : { name: returnTo };
}
