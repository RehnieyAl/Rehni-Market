/** Reanuda una sola vez, desde la raíz, el "Agregar al carrito" que un invitado dejó pendiente antes de iniciar sesión. */
import { useEffect } from "react";
import { Alert } from "react-native";
import { useRouter } from "expo-router";

import { getApiErrorDetail, getApiErrorMessage } from "@/api/apiError";
import { consumePendingAction } from "@/api/session";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useToast } from "@/hooks/useToast";
import { ErrorCode } from "@/types/ErrorCode";
import { haptics } from "@/utils/haptics";

import { useCart } from "./useCart";

// Se reanuda aquí y no en el detalle del producto: así el login vuelve a la pantalla de
// origen (Inicio, catálogo o detalle) sin abrir una segunda copia del producto.
export function useResumePendingAddToCart() {
  const router = useRouter();
  const { isUser } = useAuth();
  const { addItem } = useCart();
  const { showToast } = useToast();

  useEffect(() => {
    if (!isUser) return;

    const pending = consumePendingAction();
    if (pending?.type !== "ADD_TO_CART") return;

    addItem(pending.productId, pending.quantity, pending.variantId ?? undefined)
      .then(() => {
        haptics.added();
        showToast({
          message: "Agregado al carrito",
          actionLabel: "Ver carrito",
          onAction: () => router.navigate("/(user)/(tabs)/cart"),
        });
      })
      .catch((error) => {
        // El producto padre no se vende: con variantes, el comprador debe elegir una en el detalle.
        if (getApiErrorDetail(error)?.code === ErrorCode.VALIDATION_ERROR) {
          router.push({ pathname: "/(user)/product/[id]", params: { id: pending.productId } });
          return;
        }
        Alert.alert(
          "No se pudo agregar",
          getApiErrorMessage(error, "No se pudo agregar el producto al carrito."),
        );
      });
  }, [isUser, addItem, showToast, router]);
}
