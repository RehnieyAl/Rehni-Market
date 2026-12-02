/** Grupo del comprador: pestañas sin header y pantallas empujadas con header nativo (Atrás del sistema). */
import { Stack } from "expo-router";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { pushedScreenOptions } from "@/theme";

export default function UserLayout() {
  const { isLoading } = useAuth();

  if (isLoading) return null;

  return (
    <Stack screenOptions={pushedScreenOptions}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="products/index" options={{ title: "Catálogo" }} />
      <Stack.Screen name="offers" options={{ title: "Ofertas" }} />
      <Stack.Screen name="new" options={{ title: "Novedades" }} />
      <Stack.Screen name="search" options={{ headerShown: false }} />
      <Stack.Screen name="product/[id]" options={{ title: "" }} />
      <Stack.Screen name="store/[id]" options={{ title: "Tienda" }} />
      <Stack.Screen name="checkout" options={{ title: "Pagar" }} />
      <Stack.Screen name="orders/index" options={{ title: "Mis pedidos" }} />
      <Stack.Screen name="orders/[id]" options={{ title: "Pedido" }} />
      <Stack.Screen name="wallet" options={{ title: "RehniCoin" }} />
      <Stack.Screen name="addresses" options={{ title: "Mis direcciones" }} />
      <Stack.Screen name="account" options={{ title: "Mi cuenta" }} />
    </Stack>
  );
}
