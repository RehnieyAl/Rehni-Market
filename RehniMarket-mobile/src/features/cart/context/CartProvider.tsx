/** Estado global del carrito del comprador: sincroniza con /cart y serializa las operaciones por ítem. */
import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import {
  addToCart,
  clearCart,
  getCart,
  removeCartItem,
  updateCartItem,
} from "@/api/cartService";
import { logApiError } from "@/api/apiError";
import { onSessionCleared } from "@/api/session";
import type { Cart } from "@/types/cart";

import { CartContext } from "./CartContext";

interface Props {
  children: ReactNode;
}

const CLEAR_KEY = "__clear__";

export function CartProvider({ children }: Props) {
  const { isUser, isLoading: authLoading } = useAuth();

  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [pendingItemId, setPendingItemId] = useState<string | null>(null);

  const pendingRef = useRef<string | null>(null);
  const opSeqRef = useRef(0);

  const refreshCart = useCallback(async () => {
    if (!isUser) {
      setCart(null);
      return;
    }

    const seqAtStart = opSeqRef.current;

    try {
      setLoading(true);
      const data = await getCart();
      if (opSeqRef.current === seqAtStart) setCart(data);
      setFailed(false);
    } catch (error) {
      logApiError("carrito", error);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, [isUser]);

  useEffect(() => {
    if (authLoading || !isUser) return;

    let cancelled = false;
    const seqAtStart = opSeqRef.current;

    getCart()
      .then((data) => {
        if (cancelled) return;
        if (opSeqRef.current === seqAtStart) setCart(data);
        setFailed(false);
      })
      .catch((error) => {
        logApiError("carrito", error);
        if (!cancelled) setFailed(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authLoading, isUser]);

  // Sin esto, el carrito del usuario anterior se vería un instante al entrar con otra cuenta.
  useEffect(
    () =>
      onSessionCleared(() => {
        opSeqRef.current += 1;
        setCart(null);
        setLoading(true);
      }),
    [],
  );

  const runItemOp = useCallback(
    async (key: string, operation: () => Promise<Cart>) => {
      if (pendingRef.current) return;

      pendingRef.current = key;
      setPendingItemId(key);

      try {
        const data = await operation();
        opSeqRef.current += 1;
        setCart(data);
        setFailed(false);
      } finally {
        pendingRef.current = null;
        setPendingItemId(null);
      }
    },
    [],
  );

  const addItem = useCallback(
    async (productId: string, quantity: number, variantId?: string) => {
      const data = await addToCart({ productId, quantity, variantId });
      opSeqRef.current += 1;
      setCart(data);
      setFailed(false);
    },
    [],
  );

  const updateItem = useCallback(
    (itemId: string, quantity: number) =>
      runItemOp(itemId, () => updateCartItem(itemId, { quantity })),
    [runItemOp],
  );

  const removeItem = useCallback(
    (itemId: string) => runItemOp(itemId, () => removeCartItem(itemId)),
    [runItemOp],
  );

  const clear = useCallback(
    () => runItemOp(CLEAR_KEY, () => clearCart()),
    [runItemOp],
  );

  return (
    <CartContext.Provider
      value={{
        cart: isUser ? cart : null,
        loading,
        failed: isUser && failed,
        pendingItemId,
        totalItems: isUser ? (cart?.totalItems ?? 0) : 0,
        refreshCart,
        addItem,
        updateItem,
        removeItem,
        clear,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
