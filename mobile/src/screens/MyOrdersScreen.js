import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Platform } from "react-native";
import AuthGateShell from "../components/AuthGateShell";
import { useAuth } from "../context/AuthContext";
import { useLiveSocket } from "../context/LiveSocketContext";
import { useOrderCelebration } from "../context/OrderCelebrationContext";
import { useCart } from "../context/CartContext";
import {
  claimMyOrderRewardRequest,
  reorderMyOrderRequest,
  updateMyOrderAddressRequest} from "../services/orderService";
import { fetchMyOrders } from "../services/userService";
import { addressDraft, changeAddress, orderSections } from "../utils/accountDisplay";
import {
  ORDER_STATUSES_ALLOW_ADDRESS_EDIT} from "../utils/orderStatus";
import { getOrdersPageEyebrow } from "../utils/orderDisplay";
import { buildOrderInvoiceHtml } from "../utils/orderInvoiceHtml";
import { printInvoiceOnWeb } from "../utils/printInvoiceWeb";
import { StoreOrders } from "../components/store/entry";

export default function MyOrdersScreen({ navigation, route }) {
  const [filter, setFilter] = useState("all");
  const { isAuthenticated, token, user, isAuthLoading, refreshProfile } = useAuth();
  const { refreshCartFromServer } = useCart();
  const { seedOrderStatuses } = useOrderCelebration();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [orders, setOrders] = useState([]);
  const [reorderingOrderId, setReorderingOrderId] = useState("");
  const [claimingRewardOrderId, setClaimingRewardOrderId] = useState("");
  const [expandedOrderId, setExpandedOrderId] = useState("");
  const [editingOrderId, setEditingOrderId] = useState("");
  const [savingOrderId, setSavingOrderId] = useState("");
  const [downloadingOrderId, setDownloadingOrderId] = useState("");
  const [addressForm, setAddressForm] = useState({
    fullName: "",
    phone: "",
    line1: "",
    city: "",
    state: "",
    postalCode: "",
    country: "",
    note: ""});
  const routeInitialFilter = route?.params?.initialFilter;
  const routeOrderId = route?.params?.orderId;

  useEffect(() => {
    if (isAuthLoading) return;
    if (!isAuthenticated) {
      navigation.navigate("Login");
    }
  }, [isAuthLoading, isAuthenticated, navigation]);

  const loadOrders = useCallback(async (opts = {}) => {
    const { silent } = opts;
    try {
      if (!silent) setLoading(true);
      setError("");
      const data = await fetchMyOrders(token);
      const list = Array.isArray(data) ? data : [];
      setOrders(list);
      seedOrderStatuses(list);
    } catch (err) {
      setError(err.message || "Unable to load orders.");
    } finally {
      if (!silent) setLoading(false);
    }
  }, [token, seedOrderStatuses]);

  const onPullRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadOrders({ silent: true });
    } finally {
      setRefreshing(false);
    }
  }, [loadOrders]);

  useEffect(() => {
    if (isAuthLoading || !isAuthenticated) return;
    loadOrders();
  }, [isAuthLoading, isAuthenticated, loadOrders]);

  const { on: onLiveEvent } = useLiveSocket();
  useEffect(() => {
    if (!isAuthenticated) return undefined;
    return onLiveEvent("orders:updated", ({ order }) => {
      if (!order?._id) return;
      const orderId = String(order._id);
      setOrders((prev) => {
        const idx = prev.findIndex((item) => String(item._id) === orderId);
        if (idx < 0) return [order, ...prev];
        const next = [...prev];
        next[idx] = { ...next[idx], ...order };
        return next;
      });
    });
  }, [isAuthenticated, onLiveEvent]);

  useEffect(() => {
    if (!routeInitialFilter) return;
    const allowedFilters = new Set(["all", "active", "delivered", "cancelled"]);
    if (allowedFilters.has(routeInitialFilter)) {
      setFilter(routeInitialFilter);
    }
  }, [routeInitialFilter]);

  useEffect(() => {
    if (!routeOrderId) return;
    setExpandedOrderId(String(routeOrderId));
    setFilter(Platform.OS === "web" ? "all" : "active");
  }, [routeOrderId]);

  const { activeOrders, historyOrders, visibleOrders, counts:filterCounts } = useMemo(
    () => orderSections(orders, filter), [orders, filter]
  );
  const orderStats = {
    total: filterCounts.all,
    inFlight: filterCounts.active,
    delivered: filterCounts.delivered,
    totalSpent: Math.round(orders.reduce((sum, order) => sum + Number(order.totalPrice || 0), 0)),
  };
  const [renderCount, setRenderCount] = useState(20);
  useEffect(() => {
    setRenderCount(20);
  }, [filter]);

  const pageEyebrow = getOrdersPageEyebrow(activeOrders.length);

  const handleReorder = async (orderId) => {
    try {
      setReorderingOrderId(orderId);
      setError("");
      setSuccess("");
      const result = await reorderMyOrderRequest(token, orderId);
      await refreshCartFromServer();
      setSuccess(result.message || "Reorder added to cart.");
      navigation.navigate("Cart");
    } catch (err) {
      setError(err.message || "Unable to reorder.");
    } finally {
      setReorderingOrderId("");
    }
  };

  const canEditAddress = (order) => {
    if (!order) return false;
    if (!ORDER_STATUSES_ALLOW_ADDRESS_EDIT.includes(order.status)) return false;
    const elapsedMs = Date.now() - new Date(order.createdAt).getTime();
    return elapsedMs <= 5 * 60 * 1000;
  };

  const openEditAddress = (order) => {
    setEditingOrderId(order._id);
    const address = order.shippingAddress || {};
    setAddressForm({
      ...addressDraft(address),
      fullName: address.fullName || "",
      phone: address.phone || "",
      note: address.note || "",
    });
  };

  const handleSaveAddress = async (orderId) => {
    try {
      setSavingOrderId(orderId);
      setError("");
      setSuccess("");
      await updateMyOrderAddressRequest(token, orderId, addressForm);
      setSuccess("Order address updated successfully.");
      setEditingOrderId("");
      await loadOrders();
    } catch (err) {
      setError(err.message || "Unable to update order address.");
    } finally {
      setSavingOrderId("");
    }
  };

  const handleDownloadInvoice = async (order) => {
    try {
      setDownloadingOrderId(order._id);
      setError("");
      setSuccess("");
      const html = buildOrderInvoiceHtml(order);
      if (Platform.OS === "web") {
        printInvoiceOnWeb(html);
        setSuccess('Invoice opened. Choose "Save as PDF" in the print dialog.');
        return;
      }

      const Print = await import("expo-print");
      const Sharing = await import("expo-sharing");
      const file = await Print.printToFileAsync({ html });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(file.uri, {
          UTI: ".pdf",
          mimeType: "application/pdf"});
        setSuccess("Invoice PDF is ready.");
      } else {
        setSuccess("Invoice PDF generated on device.");
      }
    } catch (err) {
      setError(err.message || "Unable to generate invoice PDF.");
    } finally {
      setDownloadingOrderId("");
    }
  };

  const handleClaimReward = async (orderId) => {
    if (!orderId || claimingRewardOrderId) return;
    try {
      setClaimingRewardOrderId(orderId);
      setError("");
      setSuccess("");
      const result = await claimMyOrderRewardRequest(token, orderId);
      setSuccess(result?.message || "Reward claimed successfully.");
      setOrders((current) =>
        current.map((order) => (order._id === orderId ? result?.order || order : order))
      );
      await refreshProfile({ force: true });
    } catch (err) {
      setError(err.message || "Unable to claim reward.");
    } finally {
      setClaimingRewardOrderId("");
    }
  };

  const handleAddressChange = useCallback((key, value) => {
    setAddressForm((current) => changeAddress(current, key, value));
  }, []);

  if (isAuthLoading) {
    return <AuthGateShell navigation={navigation} />;
  }
  if (!isAuthenticated) {
    return <AuthGateShell signedOut navigation={navigation} />;
  }

  const OrdersView = Platform.OS === "web"
    ? require("../components/account/AccountOrders.web").default
    : StoreOrders;
  return (
    <OrdersView
      requestedOrder={routeOrderId}
      navigation={navigation}
      user={user}
      token={token}
      loading={loading}
      refreshing={refreshing}
      onRefresh={onPullRefresh}
      onReload={loadOrders}
      error={error}
      onDismissError={() => setError("")}
      success={success}
      onDismissSuccess={() => setSuccess("")}
      orders={orders}
      stats={orderStats}
      eyebrow={pageEyebrow}
      filter={filter}
      onFilterChange={setFilter}
      counts={filterCounts}
      activeOrders={activeOrders}
      historyOrders={historyOrders}
      visibleOrders={visibleOrders}
      renderCount={renderCount}
      onLoadMore={() => setRenderCount((prev) => prev + 20)}
      expandedOrderId={expandedOrderId}
      onToggleDetails={(orderId) => setExpandedOrderId((current) => (current === orderId ? "" : orderId))}
      editingOrderId={editingOrderId}
      addressForm={addressForm}
      onAddressChange={handleAddressChange}
      onOpenEdit={openEditAddress}
      onSaveAddress={handleSaveAddress}
      onCancelEdit={() => setEditingOrderId("")}
      savingOrderId={savingOrderId}
      canEditAddress={canEditAddress}
      onDownloadInvoice={handleDownloadInvoice}
      downloadingOrderId={downloadingOrderId}
      onClaimReward={handleClaimReward}
      claimingRewardOrderId={claimingRewardOrderId}
      onReorder={handleReorder}
      reorderingOrderId={reorderingOrderId}
    />
  );
}
