/** Pestaña Carrito: ítems agrupados por tienda con cantidad editable, recibo y barra fija con el total y "Continuar al pago". */
import { Fragment, useCallback, useRef, useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";

import { useCart } from "@/features/cart/hooks/useCart";
import { hasStockIssues } from "@/features/cart/stockIssues";
import { groupByStore, ordersNotice } from "@/features/cart/groupByStore";
import { ScreenContainer } from "@/components/layout/ScreenContainer";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton } from "@/components/Skeleton";
import { Receipt } from "@/components/ui/Receipt";
import { getApiErrorMessage } from "@/api/apiError";
import { formatPrice } from "@/utils/formatPrice";
import {
  colors,
  fontSize,
  fontWeight,
  lineHeight,
  radii,
  spacing,
  tabularNums,
} from "@/theme";
import type { CartItem } from "@/types/cart";

import { CartItemRow } from "./components/CartItemRow";

export function CartScreen() {
  const router = useRouter();
  const { cart, loading, failed, pendingItemId, updateItem, removeItem, clear, refreshCart } =
    useCart();

  const [refreshing, setRefreshing] = useState(false);

  // Precios y stock cambian mientras el carrito está guardado: se revalidan al volver a la pestaña.
  const firstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) {
        firstFocus.current = false;
        return;
      }
      refreshCart();
    }, [refreshCart]),
  );

  const busy = pendingItemId !== null;

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshCart();
    setRefreshing(false);
  };

  const handleQuantity = (item: CartItem, next: number) => {
    if (next === item.quantity) return;
    updateItem(item.id, next).catch((error) =>
      Alert.alert("No se pudo actualizar", getApiErrorMessage(error, "Intenta de nuevo.")),
    );
  };

  const handleRemove = (item: CartItem) => {
    removeItem(item.id).catch((error) =>
      Alert.alert("No se pudo eliminar", getApiErrorMessage(error, "Intenta de nuevo.")),
    );
  };

  const handleClear = () => {
    Alert.alert("Vaciar carrito", "Se quitarán todos los productos del carrito.", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Vaciar",
        style: "destructive",
        onPress: () =>
          clear().catch((error) =>
            Alert.alert("No se pudo vaciar", getApiErrorMessage(error, "Intenta de nuevo.")),
          ),
      },
    ]);
  };

  const items = cart?.items ?? [];

  const title = (
    <View style={styles.headerRow}>
      <Text style={styles.title} accessibilityRole="header">
        Carrito
        {items.length > 0 && (
          <Text style={styles.count}>{`  ${cart?.totalItems ?? 0}`}</Text>
        )}
      </Text>
      {items.length > 0 && (
        <Button label="Vaciar" variant="danger" onPress={handleClear} disabled={busy} />
      )}
    </View>
  );

  if (loading && !cart) {
    return (
      <ScreenContainer>
        {title}
        <View style={styles.skeletons}>
          {Array.from({ length: 3 }).map((_, index) => (
            <View key={index} style={styles.skeletonRow}>
              <Skeleton width={80} height={80} radius="sm" />
              <View style={styles.skeletonText}>
                <Skeleton width="80%" height={14} />
                <Skeleton width="40%" height={14} />
                <Skeleton width={130} height={44} radius="md" />
              </View>
            </View>
          ))}
        </View>
      </ScreenContainer>
    );
  }

  if (failed && !cart) {
    return (
      <ScreenContainer>
        {title}
        <ErrorState message="No pudimos cargar tu carrito. Revisa tu conexión." onRetry={handleRefresh} retrying={refreshing} />
      </ScreenContainer>
    );
  }

  if (items.length === 0) {
    return (
      <ScreenContainer>
        {title}
        <EmptyState
          icon="cart-outline"
          title="Tu carrito está vacío"
          message="Agrega productos y vuelve aquí para pagar."
          action={<Button label="Explorar productos" onPress={() => router.push("/(user)/products")} />}
        />
      </ScreenContainer>
    );
  }

  const stockBlocked = hasStockIssues(items);
  const stores = groupByStore(items);
  const splitNotice = ordersNotice(stores.length);
  const hasTax = Number(cart?.tax ?? 0) > 0;

  const footer = (
    <View style={styles.footer}>
      {stockBlocked && (
        <Text style={styles.blocked}>Ajusta los productos marcados para continuar.</Text>
      )}
      <View style={styles.footerRow}>
        <View>
          <Text style={styles.footerLabel}>Total</Text>
          <Text style={styles.footerTotal}>{formatPrice(cart?.total ?? "0")}</Text>
        </View>
        <Button
          label="Continuar al pago"
          onPress={() => router.push("/(user)/checkout")}
          disabled={busy || stockBlocked}
          style={styles.footerButton}
        />
      </View>
    </View>
  );

  return (
    <ScreenContainer scroll onRefresh={handleRefresh} refreshing={refreshing} footer={footer}>
      {title}

      {stores.map((store) => (
        <View key={store.companyId} style={styles.store}>
          <View style={styles.storeHeader}>
            <Ionicons name="storefront-outline" size={20} color={colors.textSecondary} />
            <Text style={styles.storeName} numberOfLines={1} accessibilityRole="header">
              {store.companyName}
            </Text>
          </View>
          {store.items.map((item, index) => (
            <Fragment key={item.id}>
              {index > 0 && <View style={styles.divider} />}
              <CartItemRow
                item={item}
                busy={busy}
                onChangeQuantity={(next) => handleQuantity(item, next)}
                onRemove={() => handleRemove(item)}
              />
            </Fragment>
          ))}
        </View>
      ))}

      <View style={styles.receipt}>
        <Receipt
          lines={[
            {
              label: `Subtotal (${cart?.totalItems ?? 0} ${cart?.totalItems === 1 ? "producto" : "productos"})`,
              value: formatPrice(cart?.subtotal ?? "0"),
            },
            { label: "IVA", value: hasTax ? formatPrice(cart?.tax ?? "0") : "No aplica" },
          ]}
        />
        <Text style={styles.note}>Pagas con tu saldo RehniCoin en el siguiente paso.</Text>
        {splitNotice && <Text style={styles.note}>{splitNotice}</Text>}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 56,
    paddingTop: spacing.sm,
  },
  title: {
    fontSize: fontSize.xl,
    lineHeight: lineHeight.xl,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  count: {
    ...tabularNums,
    fontWeight: fontWeight.regular,
    color: colors.textMuted,
  },
  skeletons: {
    gap: spacing.lg,
    paddingTop: spacing.md,
  },
  skeletonRow: {
    flexDirection: "row",
    gap: spacing.md,
  },
  skeletonText: {
    flex: 1,
    gap: spacing.sm,
  },
  store: {
    marginTop: spacing.lg,
  },
  storeHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingBottom: spacing.xs,
  },
  storeName: {
    flex: 1,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold,
    color: colors.textSecondary,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
  },
  receipt: {
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
    padding: spacing.lg,
    gap: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
  },
  note: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
  footer: {
    gap: spacing.sm,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg,
  },
  footerLabel: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
  },
  footerTotal: {
    ...tabularNums,
    fontSize: fontSize.xl,
    lineHeight: lineHeight.xl,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  footerButton: {
    flex: 1,
  },
  blocked: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.semibold,
    color: colors.offer,
  },
});
