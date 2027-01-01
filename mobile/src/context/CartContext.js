import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { getMaxOrderQuantity, isProductPurchasable } from "../utils/productAvailability";
import { useAuth } from "./AuthContext";
import { useToastSafe } from "./ToastContext";
import { fetchMyCart, replaceMyCart } from "../services/userService";
import { cartLineKey } from "../utils/productCart";
import { deferAfterFirstPaint } from "../utils/deferAfterFirstPaint";

const CartContext = createContext(undefined);

/** One short string per bag, so "did anything change since the server last had it?" is a cheap compare. */
function cartSignature(items = []) {
  return items
    .map((item) => `${cartLineKey(item)}:${Number(item.quantity) || 0}`)
    .sort()
    .join("|");
}

/**
 * The saved bag plus anything picked on this phone before it loaded (a guest who then signs in). Lines on both keep the
 * larger quantity and the richer local object; with an empty local bag the saved bag comes back untouched.
 */
function mergeCartLines(serverItems, localItems) {
  if (!localItems.length) return serverItems;
  const byKey = new Map(serverItems.map((item) => [cartLineKey(item), item]));
  for (const item of localItems) {
    const key = cartLineKey(item);
    const saved = byKey.get(key);
    byKey.set(
      key,
      saved ? { ...saved, ...item, quantity: Math.max(Number(saved.quantity) || 0, Number(item.quantity) || 0) } : item
    );
  }
  return [...byKey.values()];
}

export function CartProvider({ children }) {
  const { isAuthenticated, token } = useAuth();
  const { toastInfo } = useToastSafe();
  const [cartItems, setCartItems] = useState([]);
  const [isCartSyncing, setIsCartSyncing] = useState(false);
  /**
   * "pending" until this session's saved bag has been read, then "ok" (or "failed" if it couldn't be). Nothing is written
   * to the server while pending: at cold start the local bag is still empty, and saving that would wipe the saved one.
   */
  const hydrateStateRef = useRef("pending");
  /** Signature of the bag the server is known to hold, so unchanged bags are not sent again. */
  const lastSyncedRef = useRef(null);
  const syncTimerRef = useRef(null);

  const addToCart = useCallback(
    (product) => {
      if (!isProductPurchasable(product)) {
        return;
      }
      setCartItems((currentItems) => {
        const key = cartLineKey(product);
        const existingItem = currentItems.find((item) => cartLineKey(item) === key);
        const maxQty = getMaxOrderQuantity(product);

        if (existingItem) {
          const nextQty = existingItem.quantity + 1;
          if (maxQty > 0 && nextQty > maxQty) {
            toastInfo(`Only ${maxQty} in stock for this item.`, { title: "Stock limit" });
            return currentItems;
          }
          return currentItems.map((item) =>
            cartLineKey(item) === key ? { ...item, quantity: nextQty } : item
          );
        }

        if (maxQty < 1) {
          return currentItems;
        }

        return [...currentItems, { ...product, quantity: 1 }];
      });
    },
    [toastInfo]
  );

  /**
   * @param {string} productId
   * @param {string} [variantLabel] If omitted, removes one unit from the first cart line with this product (e.g. home list).
   */
  const removeFromCart = useCallback((productId, variantLabel) => {
    setCartItems((currentItems) => {
      if (variantLabel === undefined) {
        const idx = currentItems.findIndex((item) => item.id === productId);
        if (idx < 0) return currentItems;
        const item = currentItems[idx];
        if (item.quantity <= 1) {
          return currentItems.filter((_, i) => i !== idx);
        }
        return currentItems.map((it, i) =>
          i === idx ? { ...it, quantity: it.quantity - 1 } : it
        );
      }

      const key = cartLineKey({ id: productId, variantLabel });
      const existingItem = currentItems.find((item) => cartLineKey(item) === key);

      if (!existingItem) {
        return currentItems;
      }

      if (existingItem.quantity === 1) {
        return currentItems.filter((item) => cartLineKey(item) !== key);
      }

      return currentItems.map((item) =>
        cartLineKey(item) === key ? { ...item, quantity: item.quantity - 1 } : item
      );
    });
  }, []);

  /** Removes the line entirely (e.g. cart “Remove”). */
  const removeLineFromCart = useCallback(
    (productId, variantLabel = "") => {
      const key = cartLineKey({ id: productId, variantLabel });
      setCartItems((currentItems) => {
        const removed = currentItems.find((item) => cartLineKey(item) === key);
        if (removed) {
          const name = String(removed?.name || "Item").trim();
          toastInfo(`${name.length > 32 ? name.slice(0, 31) + "…" : name} removed from bag`, {
            title: "Removed",
            duration: 2000,
          });
        }
        return currentItems.filter((item) => cartLineKey(item) !== key);
      });
    },
    [toastInfo]
  );

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const quantityByProductId = useMemo(() => {
    const map = new Map();
    cartItems.forEach((item) => {
      const id = String(item.id || "");
      map.set(id, (map.get(id) || 0) + Number(item.quantity || 0));
    });
    return map;
  }, [cartItems]);

  const quantityByLineKey = useMemo(() => {
    const map = new Map();
    cartItems.forEach((item) => {
      map.set(cartLineKey(item), Number(item.quantity || 0));
    });
    return map;
  }, [cartItems]);

  /**
   * @param {string} productId
   * @param {string} [variantLabel] If omitted, sums quantity across all variants of this product.
   */
  const getItemQuantity = useCallback((productId, variantLabel) => {
    if (variantLabel === undefined) {
      return quantityByProductId.get(String(productId || "")) || 0;
    }
    const key = cartLineKey({ id: productId, variantLabel });
    return quantityByLineKey.get(key) || 0;
  }, [quantityByProductId, quantityByLineKey]);

  const totalAmount = useMemo(() => {
    return cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [cartItems]);

  const totalItems = useMemo(() => {
    return cartItems.reduce((sum, item) => sum + item.quantity, 0);
  }, [cartItems]);

  useEffect(() => {
    let isMounted = true;

    // A new session (or a refreshed token) starts unsynced until its saved bag has been read.
    hydrateStateRef.current = "pending";
    lastSyncedRef.current = null;

    async function hydrateCart() {
      try {
        setIsCartSyncing(true);
        const serverItems = await fetchMyCart();
        if (!isMounted) return;
        lastSyncedRef.current = cartSignature(serverItems);
        hydrateStateRef.current = "ok";
        setCartItems((local) => mergeCartLines(serverItems, local));
      } catch {
        // Continue with local state if server load fails (never save an empty bag over one we couldn't read).
        if (isMounted) hydrateStateRef.current = "failed";
      } finally {
        if (isMounted) {
          setIsCartSyncing(false);
        }
      }
    }

    if (!isAuthenticated || !token) {
      setCartItems([]);
      setIsCartSyncing(false);
      return () => {
        isMounted = false;
      };
    }

    const cancelDeferred = deferAfterFirstPaint(() => {
      hydrateCart();
    }, { timeoutMs: 2000 });

    return () => {
      isMounted = false;
      cancelDeferred();
    };
  }, [isAuthenticated, token]);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      return;
    }
    const state = hydrateStateRef.current;
    if (state === "pending" || (state === "failed" && cartItems.length === 0)) {
      return;
    }
    const savedItems = cartItems.filter((item) => !item.isLocalDemo);
    if (state === "failed" && !savedItems.length) return;
    const signature = cartSignature(savedItems);
    if (signature === lastSyncedRef.current) {
      return;
    }

    if (syncTimerRef.current) {
      clearTimeout(syncTimerRef.current);
    }
    syncTimerRef.current = setTimeout(() => {
      replaceMyCart(savedItems)
        .then(() => {
          lastSyncedRef.current = signature;
        })
        .catch(() => {
          // Ignore sync error; user can continue using cart offline.
        });
    }, 300);

    return () => {
      if (syncTimerRef.current) {
        clearTimeout(syncTimerRef.current);
      }
    };
  }, [cartItems, isAuthenticated, token]);

  const refreshCartFromServer = useCallback(async () => {
    if (!isAuthenticated || !token) {
      setCartItems([]);
      return [];
    }
    try {
      setIsCartSyncing(true);
      const serverItems = await fetchMyCart();
      lastSyncedRef.current = cartSignature(serverItems);
      hydrateStateRef.current = "ok";
      setCartItems(serverItems);
      return serverItems;
    } finally {
      setIsCartSyncing(false);
    }
  }, [isAuthenticated, token]);

  const value = useMemo(
    () => ({
      cartItems,
      totalAmount,
      totalItems,
      isCartSyncing,
      addToCart,
      removeFromCart,
      removeLineFromCart,
      clearCart,
      getItemQuantity,
      refreshCartFromServer,
    }),
    [
      cartItems,
      totalAmount,
      totalItems,
      isCartSyncing,
      addToCart,
      removeFromCart,
      removeLineFromCart,
      clearCart,
      getItemQuantity,
      refreshCartFromServer,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside a CartProvider");
  }

  return context;
}
