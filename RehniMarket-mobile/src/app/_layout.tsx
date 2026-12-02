/** Raíz de la app: providers globales (sesión, carrito, favoritos, avisos), salida al login cuando la sesión termina y reanudación de la acción pendiente. */
import { useEffect } from "react";
import { Stack, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";

import { AuthProvider } from "@/features/auth/context/AuthProvider";
import { CartProvider } from "@/features/cart/context/CartProvider";
import { FavoritesProvider } from "@/features/favorites/context/FavoritesProvider";
import { useResumePendingAddToCart } from "@/features/cart/hooks/useResumePendingAddToCart";
import { ToastProvider } from "@/components/feedback/ToastProvider";
import { onSessionCleared } from "@/api/session";
import { colors, stackScreenOptions } from "@/theme";

// La vista raíz nativa es blanca por defecto: sin esto se ve un destello claro bajo las
// transiciones y el teclado. La documentación pide llamarlo fuera de los componentes.
SystemUI.setBackgroundColorAsync(colors.background).catch(() => {});

export const unstable_settings = {
  initialRouteName: "(user)",
};

export default function RootLayout() {
  return (
    <AuthProvider>
      <CartProvider>
        <FavoritesProvider>
          <ToastProvider>
            <RootNavigation />
          </ToastProvider>
        </FavoritesProvider>
      </CartProvider>
    </AuthProvider>
  );
}

function RootNavigation() {
  const router = useRouter();
  useResumePendingAddToCart();

  // Sesión vencida, cuenta bloqueada o rol no permitido: se muestra el motivo en el login.
  // Con push (no replace) el comprador puede volver atrás y seguir navegando como invitado.
  useEffect(
    () =>
      onSessionCleared((reason) => {
        if (reason !== "logout") router.push("/(auth)/login");
      }),
    [router],
  );

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={stackScreenOptions}>
        <Stack.Screen name="(user)" />
        <Stack.Screen name="(auth)" />
      </Stack>
    </>
  );
}
