/** Checkout (tarea enfocada): total frente al saldo RehniCoin, dirección de entrega, productos y pago en un solo paso. */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Stack, useFocusEffect, useRouter } from "expo-router";

import { useCart } from "@/features/cart/hooks/useCart";
import { hasStockIssues } from "@/features/cart/stockIssues";
import { groupByStore, ordersNotice } from "@/features/cart/groupByStore";
import { getAddresses } from "@/api/addressService";
import { getMyWallet } from "@/api/walletService";
import { checkout } from "@/api/checkoutService";
import { getApiErrorDetail, getApiErrorMessage } from "@/api/apiError";
import { ErrorCode } from "@/types/ErrorCode";
import { AddressSheet } from "@/features/addresses/components/AddressSheet";
import { ScreenContainer } from "@/components/layout/ScreenContainer";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton } from "@/components/Skeleton";
import { Receipt } from "@/components/ui/Receipt";
import { ProductPlate } from "@/components/product/ProductPlate";
import { formatPrice } from "@/utils/formatPrice";
import { useApiResource } from "@/hooks/useApiResource";
import {
  colors,
  fontSize,
  fontWeight,
  lineHeight,
  radii,
  spacing,
  tabularNums,
} from "@/theme";
import type { Address } from "@/types/address";
import type { CheckoutSummary } from "@/types/checkout";

import { OrderConfirmed } from "./components/OrderConfirmed";

const MAX_WIDTH = 640;
const STRIP_LIMIT = 5;

export function CheckoutScreen() {
  const router = useRouter();
  const { cart, loading: cartLoading, failed: cartFailed, refreshCart } = useCart();

  const addressList = useApiResource(getAddresses, "direcciones del checkout");
  const wallet = useApiResource(getMyWallet, "saldo del checkout");

  const [addedAddresses, setAddedAddresses] = useState<Address[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetDismissed, setSheetDismissed] = useState(false);

  const [confirming, setConfirming] = useState(false);
  // El estado se actualiza en el siguiente render: dos toques seguidos alcanzarían a crear
  // dos pedidos. El ref bloquea el segundo envío de inmediato.
  const submittingRef = useRef(false);
  const [result, setResult] = useState<CheckoutSummary | null>(null);
  const [itemsOpen, setItemsOpen] = useState(false);

  // Stock y precios pudieron cambiar desde que se armó el carrito: se revalidan al entrar.
  useEffect(() => {
    void refreshCart();
  }, [refreshCart]);

  // Al volver de recargar RehniCoin el saldo cambió: sin esto seguiría diciendo "te faltan".
  const firstFocus = useRef(true);
  const reloadWallet = wallet.reload;
  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) {
        firstFocus.current = false;
        return;
      }
      reloadWallet();
    }, [reloadWallet]),
  );

  const addresses = useMemo(() => {
    const loaded = addressList.data ?? [];
    return [...addedAddresses, ...loaded.filter((a) => !addedAddresses.some((n) => n.id === a.id))];
  }, [addressList.data, addedAddresses]);

  const selectedAddress =
    addresses.find((a) => a.id === selectedId) ??
    addresses.find((a) => a.isDefault) ??
    addresses[0] ??
    null;

  const needsAddress = !addressList.loading && !addressList.failed && addresses.length === 0;
  const showSheet = sheetOpen || (needsAddress && !sheetDismissed && !result);

  const items = cart?.items ?? [];
  const total = cart?.total ?? "0";

  const balance = wallet.data?.balance ?? null;
  const missingBalance = balance !== null ? Number(total) - Number(balance) : 0;
  const hasEnoughBalance = balance !== null && missingBalance <= 0;
  const stockBlocked = hasStockIssues(items);

  const closeSheet = () => {
    setSheetOpen(false);
    setSheetDismissed(true);
  };

  const handleAddressAdded = (address: Address) => {
    setAddedAddresses((prev) => [address, ...prev.filter((a) => a.id !== address.id)]);
    setSelectedId(address.id);
    closeSheet();
  };

  const handleConfirm = async () => {
    if (submittingRef.current) return;

    if (!selectedAddress) {
      setSheetOpen(true);
      return;
    }

    submittingRef.current = true;
    setConfirming(true);

    try {
      const summary = await checkout({ addressId: selectedAddress.id });
      await refreshCart();
      setResult(summary);
    } catch (error) {
      const detail = getApiErrorDetail(error);

      if (detail?.code === ErrorCode.ADDRESS_REQUIRED) {
        setSheetOpen(true);
        return;
      }

      if (
        detail?.code === ErrorCode.INSUFFICIENT_STOCK ||
        detail?.code === ErrorCode.PRODUCT_NOT_FOUND ||
        detail?.code === ErrorCode.VARIANT_NOT_FOUND
      ) {
        await refreshCart();
        Alert.alert(
          "Producto no disponible",
          detail.message ?? "Un producto de tu carrito ya no está disponible. Revisa tu carrito.",
        );
        return;
      }

      // El carrito y la dirección quedan intactos: el comprador puede reintentar sin rehacer nada.
      Alert.alert(
        "No se pudo completar el pago",
        getApiErrorMessage(error, "Revisa tu conexión e intenta de nuevo."),
      );
    } finally {
      submittingRef.current = false;
      setConfirming(false);
    }
  };

  if (result) {
    const single = result.orders.length === 1 ? result.orders[0] : null;

    return (
      <ScreenContainer scroll maxWidth={MAX_WIDTH} edges={[]}>
        <Stack.Screen options={{ title: "", headerBackVisible: false, gestureEnabled: false }} />
        <OrderConfirmed
          result={result}
          onViewOrders={() =>
            single
              ? router.replace({ pathname: "/(user)/orders/[id]", params: { id: single.id } })
              : router.replace("/(user)/orders")
          }
          onKeepShopping={() => router.dismissTo("/(user)/(tabs)")}
        />
      </ScreenContainer>
    );
  }

  if ((cartLoading && !cart) || addressList.loading) {
    return (
      <ScreenContainer maxWidth={MAX_WIDTH} edges={[]}>
        <View style={styles.skeletons}>
          <Skeleton width="40%" height={14} />
          <Skeleton width="65%" height={34} />
          <Skeleton width="80%" height={16} />
          <Skeleton height={96} radius="md" />
          <Skeleton height={160} radius="md" />
        </View>
      </ScreenContainer>
    );
  }

  if (cartFailed && !cart) {
    return (
      <ScreenContainer maxWidth={MAX_WIDTH} edges={[]}>
        <ErrorState message="No pudimos cargar tu carrito. Revisa tu conexión." onRetry={refreshCart} />
      </ScreenContainer>
    );
  }

  if (items.length === 0) {
    return (
      <ScreenContainer maxWidth={MAX_WIDTH} edges={[]}>
        <EmptyState
          icon="cart-outline"
          title="Tu carrito está vacío"
          message="Agrega productos para poder pagar."
          action={<Button label="Explorar productos" onPress={() => router.push("/(user)/products")} />}
        />
      </ScreenContainer>
    );
  }

  const balanceLine = wallet.loading ? (
    <Skeleton width={220} height={16} />
  ) : wallet.failed ? (
    <Pressable onPress={wallet.reload} hitSlop={8} accessibilityRole="button">
      <Text style={styles.consequence}>
        No pudimos consultar tu saldo. <Text style={styles.link}>Reintentar</Text>
      </Text>
    </Pressable>
  ) : hasEnoughBalance ? (
    <Text style={styles.consequence}>
      Saldo RehniCoin {formatPrice(balance ?? "0")}. Después del pago te quedan{" "}
      <Text style={styles.consequenceStrong}>
        {formatPrice(String(Number(balance) - Number(total)))}
      </Text>
    </Text>
  ) : (
    <View style={styles.shortage}>
      <Text style={[styles.consequence, styles.shortageText]}>
        Tu saldo es {formatPrice(balance ?? "0")}. Te faltan {formatPrice(String(missingBalance))}.
      </Text>
      <Button
        label="Recargar RehniCoin"
        variant="outline"
        onPress={() => router.push("/(user)/wallet")}
      />
    </View>
  );

  // Se avisa antes de pagar: después llegan varios pedidos y varias entregas.
  const splitNotice = ordersNotice(groupByStore(items).length);

  const footer = (
    <View style={styles.footer}>
      {stockBlocked && (
        <Text style={styles.blocked}>Hay productos sin stock suficiente. Ajústalos en el carrito.</Text>
      )}
      <Button
        label={selectedAddress ? `Pagar ${formatPrice(total)}` : "Elige una dirección"}
        onPress={handleConfirm}
        loading={confirming}
        disabled={!hasEnoughBalance || stockBlocked || cartLoading}
        accessibilityHint="Descuenta el total de tu saldo RehniCoin y crea el pedido"
      />
    </View>
  );

  return (
    <>
      <ScreenContainer scroll maxWidth={MAX_WIDTH} edges={[]} footer={footer} footerInset>
        <View style={styles.hero}>
          <Text style={styles.heroLabel}>Total a pagar</Text>
          <Text style={styles.heroTotal} accessibilityRole="header">
            {formatPrice(total)}
          </Text>
          {balanceLine}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Dirección de entrega</Text>
            {selectedAddress && (
              <Button label="Cambiar" variant="text" onPress={() => setSheetOpen(true)} />
            )}
          </View>

          {addressList.failed ? (
            <ErrorState message="No se pudieron cargar tus direcciones." onRetry={addressList.reload} />
          ) : selectedAddress ? (
            <View style={styles.group}>
              <Text style={styles.addressName}>
                {selectedAddress.label ?? "Dirección"}
                {selectedAddress.fullName ? ` · ${selectedAddress.fullName}` : ""}
              </Text>
              <Text style={styles.addressText}>
                {selectedAddress.address}, {selectedAddress.city}, {selectedAddress.department}
              </Text>
              <Text style={styles.addressText}>Tel. {selectedAddress.phone}</Text>
            </View>
          ) : (
            <Button
              label="Agregar dirección de entrega"
              variant="outline"
              onPress={() => setSheetOpen(true)}
            />
          )}
        </View>

        <View style={styles.section}>
          <Pressable
            style={styles.sectionHeader}
            onPress={() => setItemsOpen((open) => !open)}
            accessibilityRole="button"
            accessibilityState={{ expanded: itemsOpen }}
          >
            <Text style={styles.sectionTitle}>
              Productos <Text style={styles.sectionCount}>({items.length})</Text>
            </Text>
            <Ionicons
              name={itemsOpen ? "chevron-up" : "chevron-down"}
              size={20}
              color={colors.textSecondary}
            />
          </Pressable>

          {itemsOpen ? (
            items.map((item) => {
              const label =
                item.options.length > 0
                  ? item.options.map((option) => option.value).join(" / ")
                  : (item.color?.name ?? item.variantName);

              return (
                <View key={item.id} style={styles.itemRow}>
                  <ProductPlate uri={item.image} size="thumb" style={styles.itemThumb} />
                  <View style={styles.itemText}>
                    <Text style={styles.itemName} numberOfLines={2}>
                      {item.name}
                    </Text>
                    <Text style={styles.itemMeta}>
                      {item.quantity} ×{label ? ` ${label} · ` : " "}
                      {item.companyName}
                    </Text>
                  </View>
                  <Text style={styles.itemPrice}>{formatPrice(item.subtotal)}</Text>
                </View>
              );
            })
          ) : (
            <View style={styles.thumbStrip}>
              {items.slice(0, STRIP_LIMIT).map((item) => (
                <ProductPlate key={item.id} uri={item.image} size="thumb" style={styles.stripThumb} />
              ))}
              {items.length > STRIP_LIMIT && (
                <Text style={styles.sectionCount}>+{items.length - STRIP_LIMIT}</Text>
              )}
            </View>
          )}
        </View>

        <View style={[styles.group, styles.receipt]}>
          <Receipt
            lines={[
              { label: "Subtotal", value: formatPrice(cart?.subtotal ?? "0") },
              {
                label: "IVA",
                value: Number(cart?.tax ?? 0) > 0 ? formatPrice(cart?.tax ?? "0") : "No aplica",
              },
            ]}
            total={{ label: "Total", value: formatPrice(total) }}
          />
          {splitNotice && <Text style={styles.splitNotice}>{splitNotice}</Text>}
        </View>
      </ScreenContainer>

      <AddressSheet
        visible={showSheet}
        onClose={closeSheet}
        addresses={addresses}
        selectedId={selectedAddress?.id ?? null}
        onSelect={(address) => setSelectedId(address.id)}
        onAdded={handleAddressAdded}
      />
    </>
  );
}

const styles = StyleSheet.create({
  skeletons: {
    paddingTop: spacing.lg,
    gap: spacing.md,
  },
  hero: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.xs,
  },
  heroLabel: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  heroTotal: {
    ...tabularNums,
    fontSize: fontSize.display,
    lineHeight: lineHeight.display,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  consequence: {
    ...tabularNums,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    color: colors.textSecondary,
  },
  consequenceStrong: {
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
  },
  link: {
    fontWeight: fontWeight.semibold,
    color: colors.link,
  },
  shortage: {
    gap: spacing.md,
    alignItems: "flex-start",
  },
  shortageText: {
    color: colors.offer,
    fontWeight: fontWeight.semibold,
  },
  section: {
    gap: spacing.sm,
    paddingVertical: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  sectionHeader: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
  },
  sectionCount: {
    ...tabularNums,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.regular,
    color: colors.textMuted,
  },
  group: {
    padding: spacing.lg,
    gap: 2,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
  },
  addressName: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
  },
  addressText: {
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    color: colors.textSecondary,
  },
  thumbStrip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  stripThumb: {
    width: 48,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.xs,
  },
  itemThumb: {
    width: 56,
  },
  itemText: {
    flex: 1,
    gap: 2,
  },
  itemName: {
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    color: colors.textPrimary,
  },
  itemMeta: {
    ...tabularNums,
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
  itemPrice: {
    ...tabularNums,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
  },
  receipt: {
    marginBottom: spacing.xl,
  },
  splitNotice: {
    marginTop: spacing.md,
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    color: colors.textSecondary,
  },
  footer: {
    gap: spacing.sm,
  },
  blocked: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.semibold,
    color: colors.offer,
  },
});
