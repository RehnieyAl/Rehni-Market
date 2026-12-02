/** Fila de pedido en el historial: lo que se compró y su estado, la tienda, referencia y fecha, y el total en cifras tabulares. */
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import { Badge } from "@/components/ui/Badge";
import { formatPrice } from "@/utils/formatPrice";
import { ORDER_STATUS_LABEL, ORDER_STATUS_TONE } from "../orderStatus";
import { orderSummary } from "../orderSummary";
import { colors, fontSize, fontWeight, spacing, tabularNums } from "@/theme";
import type { Order } from "@/types/order";

interface Props {
  order: Order;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("es-CO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function OrderCard({ order }: Props) {
  const router = useRouter();
  const status = ORDER_STATUS_LABEL[order.status];
  const summary = orderSummary(order);

  return (
    <Pressable
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      onPress={() => router.push({ pathname: "/(user)/orders/[id]", params: { id: order.id } })}
      accessibilityRole="button"
      accessibilityLabel={`${summary}, ${order.companyName}, ${status}, ${formatPrice(order.total)}, pedido ${order.reference}`}
    >
      <View style={styles.body}>
        <View style={styles.topRow}>
          <Text style={styles.summary} numberOfLines={1}>
            {summary}
          </Text>
          <Badge tone={ORDER_STATUS_TONE[order.status]} label={status} />
        </View>

        <Text style={styles.store} numberOfLines={1}>
          {order.companyName}
        </Text>

        <View style={styles.bottomRow}>
          <Text style={styles.meta} numberOfLines={1}>
            {order.reference} · {formatDate(order.createdAt)}
          </Text>
          <Text style={styles.total}>{formatPrice(order.total)}</Text>
        </View>
      </View>

      <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 72,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  pressed: {
    opacity: 0.7,
  },
  body: {
    flex: 1,
    gap: spacing.xs,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  store: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  summary: {
    flexShrink: 1,
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
  },
  meta: {
    ...tabularNums,
    flexShrink: 1,
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
  total: {
    ...tabularNums,
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
  },
});
