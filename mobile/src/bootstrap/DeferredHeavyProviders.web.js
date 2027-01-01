import React, { useEffect } from "react";
import { AuthProvider } from "../context/AuthContext";
import { CartProvider } from "../context/CartContext";
import { LiveSocketProvider } from "../context/LiveSocketContext";
import { OrderCelebrationProvider } from "../context/OrderCelebrationContext";
import { ApiHealthProvider } from "../context/ApiHealthContext";
import BackendOfflineBanner from "../components/BackendOfflineBanner";
import { scheduleCatalogPrefetch } from "../utils/prefetchCatalog";
import { navigationRef } from "../navigation/navigationRef";

// Keep the navigator mounted across first paint. Health checks and socket
// connections already defer their own work inside their providers.
export default function DeferredHeavyProviders({ children }) {
  useEffect(() => scheduleCatalogPrefetch({ timeoutMs: 900 }), []);

  return (
    <AuthProvider>
      <CartProvider>
        <ApiHealthProvider>
          <LiveSocketProvider>
            <OrderCelebrationProvider navigationRef={navigationRef}>
              <BackendOfflineBanner />
              {children}
            </OrderCelebrationProvider>
          </LiveSocketProvider>
        </ApiHealthProvider>
      </CartProvider>
    </AuthProvider>
  );
}
