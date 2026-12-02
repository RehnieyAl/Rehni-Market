/** Pestaña Perfil (lista agrupada): identidad, pedidos en curso y último pedido, saldo, cuenta y cierre de sesión. */
import { useCallback, useRef } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { useFocusEffect, useRouter } from "expo-router";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { useFavorites } from "@/features/favorites/hooks/useFavorites";
import { getMyWallet } from "@/api/walletService";
import { getMyOrders } from "@/api/orderService";
import { ORDER_STATUS_LABEL } from "@/features/orders/orderStatus";
import { orderSummary } from "@/features/orders/orderSummary";
import type { OrderStatus } from "@/types/order";
import { ScreenContainer } from "@/components/layout/ScreenContainer";
import { MenuRow } from "@/components/ui/MenuRow";
import { useApiResource } from "@/hooks/useApiResource";
import { formatPrice } from "@/utils/formatPrice";
import { colors, fontSize, fontWeight, lineHeight, radii, spacing } from "@/theme";

// Mismo criterio que el resumen del panel web: en curso = aún no entregado ni cancelado.
const IN_PROGRESS: ReadonlySet<OrderStatus> = new Set(["pending", "paid", "processing", "shipped"]);
const fetchRecentOrders = () => getMyOrders(1, 10);

export function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { count: favoritesCount } = useFavorites();

  const wallet = useApiResource(getMyWallet, "saldo del perfil");
  const orders = useApiResource(fetchRecentOrders, "resumen de pedidos del perfil");

  // El saldo cambia al pagar o recargar en otras pantallas: se refresca al volver a la pestaña.
  const firstFocus = useRef(true);
  const reloadWallet = wallet.reload;
  const reloadOrders = orders.reload;
  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) {
        firstFocus.current = false;
        return;
      }
      reloadWallet();
      reloadOrders();
    }, [reloadWallet, reloadOrders]),
  );

  const recentOrders = orders.data?.items ?? [];
  const inProgress = recentOrders.filter((order) => IN_PROGRESS.has(order.status)).length;
  const lastOrder = recentOrders[0] ?? null;

  const initial = user?.name?.charAt(0)?.toUpperCase() ?? "?";

  const walletValue = wallet.loading
    ? "…"
    : wallet.failed || !wallet.data
      ? "Toca para reintentar"
      : formatPrice(wallet.data.balance);

  const handleLogout = () => {
    Alert.alert("Cerrar sesión", "Tendrás que volver a iniciar sesión para comprar.", [
      { text: "Cancelar", style: "cancel" },
      { text: "Cerrar sesión", style: "destructive", onPress: logout },
    ]);
  };

  return (
    <ScreenContainer scroll>
      <Text style={styles.title} accessibilityRole="header">
        Perfil
      </Text>

      <View style={styles.identity}>
        <View style={styles.avatar}>
          {user?.profileImagen ? (
            <Image source={{ uri: user.profileImagen }} style={styles.avatarImage} />
          ) : (
            <Text style={styles.avatarInitial}>{initial}</Text>
          )}
        </View>

        <View style={styles.identityText}>
          <Text style={styles.name} numberOfLines={1}>
            {user?.name}
          </Text>
          <Text style={styles.email} numberOfLines={1}>
            {user?.email}
          </Text>
        </View>
      </View>

      <Text style={styles.groupLabel}>Compras</Text>
      <View style={styles.group}>
        <MenuRow
          icon="bag-handle-outline"
          label="Mis pedidos"
          value={inProgress > 0 ? `${inProgress} en curso` : undefined}
          onPress={() => router.push("/(user)/orders")}
        />
        {lastOrder && (
          <MenuRow
            icon="receipt-outline"
            label={`Último pedido: ${orderSummary(lastOrder)}`}
            value={ORDER_STATUS_LABEL[lastOrder.status]}
            onPress={() =>
              router.push({ pathname: "/(user)/orders/[id]", params: { id: lastOrder.id } })
            }
          />
        )}
        <MenuRow
          icon="heart-outline"
          label="Favoritos"
          value={favoritesCount > 0 ? String(favoritesCount) : undefined}
          onPress={() => router.navigate("/(user)/(tabs)/favorites")}
        />
        <MenuRow
          icon="location-outline"
          label="Mis direcciones"
          onPress={() => router.push("/(user)/addresses")}
          last
        />
      </View>

      <Text style={styles.groupLabel}>Dinero</Text>
      <View style={styles.group}>
        <MenuRow
          icon="wallet-outline"
          label="RehniCoin"
          value={walletValue}
          onPress={() =>
            wallet.failed ? wallet.reload() : router.push("/(user)/wallet")
          }
          last
        />
      </View>

      <Text style={styles.groupLabel}>Cuenta</Text>
      <View style={styles.group}>
        <MenuRow
          icon="person-outline"
          label="Mi cuenta"
          onPress={() => router.push("/(user)/account")}
          last
        />
      </View>

      <View style={[styles.group, styles.logout]}>
        <MenuRow
          icon="log-out-outline"
          label="Cerrar sesión"
          tone="danger"
          onPress={handleLogout}
          last
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: {
    paddingTop: spacing.md,
    fontSize: fontSize.xl,
    lineHeight: lineHeight.xl,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  identity: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.xl,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: radii.full,
    backgroundColor: colors.primaryMuted,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  avatarInitial: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.link,
  },
  identityText: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: fontSize.xl,
    lineHeight: lineHeight.xl,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  email: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  groupLabel: {
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.lg,
    fontSize: fontSize.xs,
    fontWeight: fontWeight.semibold,
    color: colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  group: {
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    overflow: "hidden",
  },
  logout: {
    marginTop: spacing.xl,
    marginBottom: spacing.xxl,
  },
});
