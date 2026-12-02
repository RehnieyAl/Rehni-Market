/** Detalle de un pedido (Hero de estado): estado y línea de tiempo, productos con devolución, entrega, recibo y cancelación. */
import { useCallback, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Stack, useFocusEffect, useRouter } from "expo-router";

import { cancelMyOrder, getMyOrderDetail } from "@/api/orderService";
import { getApiErrorDetail, getApiErrorMessage, logApiError } from "@/api/apiError";
import { ErrorCode } from "@/types/ErrorCode";
import { Receipt } from "@/components/ui/Receipt";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton } from "@/components/Skeleton";
import { Button } from "@/components/Button";
import { OrderTimeline } from "@/features/orders/components/OrderTimeline";
import { OrderItemsList } from "@/features/orders/components/OrderItemsList";
import { RequestReturnSheet } from "@/features/returns/components/RequestReturnSheet";
import { ReturnStatusCard } from "@/features/returns/components/ReturnStatusCard";
import { canRequestItemReturn } from "@/features/returns/returnStatus";
import { ORDER_STATUS_LABEL, isCancellable } from "@/features/orders/orderStatus";
import { formatPrice } from "@/utils/formatPrice";
import { useResponsive } from "@/hooks/useResponsive";
import { colors, fontSize, fontWeight, lineHeight, radii, spacing } from "@/theme";
import type { Order, OrderItem } from "@/types/order";

interface Props {
  orderId: string;
}

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("es-CO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function OrderDetailScreen({ orderId }: Props) {
  const router = useRouter();
  const responsive = useResponsive();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [returnItem, setReturnItem] = useState<OrderItem | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setFailed(false);
      setNotFound(false);
      const data = await getMyOrderDetail(orderId);
      setOrder(data);
    } catch (error) {
      logApiError("detalle del pedido", error);
      if (getApiErrorDetail(error)?.code === ErrorCode.ORDER_NOT_FOUND) setNotFound(true);
      else setFailed(true);
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const handleCancel = () => {
    if (!order) return;

    Alert.alert(
      "Cancelar pedido",
      `Te devolveremos ${formatPrice(order.total)} a tu saldo RehniCoin. Esta acción no se puede deshacer.`,
      [
      { text: "Volver", style: "cancel" },
      {
        text: "Cancelar pedido",
        style: "destructive",
        onPress: async () => {
          try {
            setCancelling(true);
            const updated = await cancelMyOrder(order.id);
            setOrder(updated);
          } catch (error) {
            Alert.alert(
              "No se pudo cancelar",
              getApiErrorMessage(error, "Intenta de nuevo."),
            );
          } finally {
            setCancelling(false);
          }
        },
      },
      ],
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={["left", "right"]}>
        <View style={styles.skeletons}>
          <Skeleton width="50%" height={26} />
          <Skeleton height={56} radius="md" />
          <Skeleton height={160} radius="md" />
        </View>
      </SafeAreaView>
    );
  }

  if (notFound) {
    return (
      <SafeAreaView style={styles.safeArea} edges={["left", "right"]}>
        <View style={styles.center}>
          <EmptyState
            icon="receipt-outline"
            title="No encontramos este pedido"
            message="Revisa tu historial de pedidos."
            action={<Button label="Ver mis pedidos" variant="outline" onPress={() => router.replace("/(user)/orders")} />}
          />
        </View>
      </SafeAreaView>
    );
  }

  if (failed || !order) {
    return (
      <SafeAreaView style={styles.safeArea} edges={["left", "right"]}>
        <View style={styles.center}>
          <ErrorState message="No se pudo cargar el pedido." onRetry={load} />
        </View>
      </SafeAreaView>
    );
  }

  const totalDiscount = order.items.reduce((sum, item) => {
    if (!item.originalUnitPrice) return sum;
    const diff = (Number(item.originalUnitPrice) - Number(item.unitPrice)) * item.quantity;
    return sum + Math.max(diff, 0);
  }, 0);

  const hasTax = Number(order.tax) > 0;

  return (
    <SafeAreaView style={styles.safeArea} edges={["left", "right"]}>
      <Stack.Screen options={{ title: `Pedido ${order.reference}` }} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.frame, { maxWidth: Math.min(responsive.contentMaxWidth, 640) }]}>
          <View style={styles.statusBlock}>
            <Text style={styles.status} accessibilityRole="header">
              {ORDER_STATUS_LABEL[order.status]}
            </Text>
            <Text style={styles.date}>
              Pedido el {formatDateTime(order.createdAt)} · {order.companyName}
            </Text>
          </View>

          <OrderTimeline status={order.status} />

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Entrega</Text>
            <View style={styles.infoCard}>
              <Text style={styles.infoName}>{order.buyerName}</Text>
              <Text style={styles.infoText}>{order.buyerEmail}</Text>
              {order.buyerPhone && <Text style={styles.infoText}>Tel: {order.buyerPhone}</Text>}

              {order.deliveryAddress && (
                <Text style={[styles.infoText, styles.addressLine]}>
                  {order.deliveryAddress.label ? `${order.deliveryAddress.label} · ` : ""}
                  {order.deliveryAddress.address}, {order.deliveryAddress.city},{" "}
                  {order.deliveryAddress.department}
                </Text>
              )}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Productos</Text>
            <OrderItemsList
              items={order.items}
              renderItemFooter={(item) => {
                const itemReturn = order.returns.find((entry) => entry.orderItemId === item.id);
                if (itemReturn) return <ReturnStatusCard data={itemReturn} />;
                if (!canRequestItemReturn(order.status, item.id, order.returns)) return null;
                return (
                  <Button
                    label="Solicitar devolución"
                    variant="text"
                    onPress={() => setReturnItem(item)}
                    style={styles.returnButton}
                  />
                );
              }}
            />
          </View>

          {order.shippingCarrier && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Envío</Text>
              <View style={styles.infoCard}>
                <Text style={styles.infoName}>{order.shippingCarrier.name}</Text>
                {order.trackingNumber && (
                  <Text style={styles.infoText}>Guía: {order.trackingNumber}</Text>
                )}
              </View>
            </View>
          )}

          <View style={styles.infoCard}>
            <Receipt
              lines={[
                { label: "Subtotal", value: formatPrice(order.subtotal) },
                ...(totalDiscount > 0
                  ? [
                      {
                        label: "Descuentos",
                        value: `-${formatPrice(totalDiscount)}`,
                        tone: "positive" as const,
                      },
                    ]
                  : []),
                { label: "IVA", value: hasTax ? formatPrice(order.tax) : "No aplica" },
              ]}
              total={{ label: "Total pagado", value: formatPrice(order.total) }}
            />
          </View>

          {isCancellable(order.status) && (
            <Button
              label="Cancelar pedido"
              variant="danger"
              onPress={handleCancel}
              loading={cancelling}
              style={styles.cancelButton}
            />
          )}
        </View>
      </ScrollView>

      <RequestReturnSheet
        orderId={order.id}
        item={returnItem}
        onClose={() => setReturnItem(null)}
        onSubmitted={load}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  returnButton: {
    alignSelf: "flex-start",
    paddingHorizontal: 0,
  },
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  skeletons: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    padding: spacing.lg,
  },
  scrollContent: {
    alignItems: "center",
    paddingBottom: spacing.xxl,
  },
  frame: {
    width: "100%",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: spacing.xl,
  },
  statusBlock: {
    gap: spacing.xs,
  },
  status: {
    fontSize: fontSize.xl,
    lineHeight: lineHeight.xl,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  date: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  section: {
    gap: spacing.sm,
  },
  sectionTitle: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
  },
  infoCard: {
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    gap: 2,
  },
  infoName: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
  },
  infoText: {
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    color: colors.textSecondary,
  },
  addressLine: {
    marginTop: spacing.xs,
  },
  cancelButton: {
    alignSelf: "center",
  },
});
