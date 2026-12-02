/** Productos de un pedido con variante, precio unitario y subtotal; admite un pie por ítem (devoluciones). */
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import { formatPrice } from "@/utils/formatPrice";
import { colors, fontSize, fontWeight, lineHeight, spacing, tabularNums } from "@/theme";
import type { OrderItem } from "@/types/order";

interface Props {
  items: OrderItem[];
  renderItemFooter?: (item: OrderItem) => ReactNode;
}

function comboLabel(item: OrderItem): string | null {
  if (item.attributes && Object.keys(item.attributes).length > 0) {
    return Object.entries(item.attributes)
      .map(([key, value]) => `${key}: ${value}`)
      .join(" · ");
  }
  return item.variantName;
}

export function OrderItemsList({ items, renderItemFooter }: Props) {
  return (
    <View style={styles.container}>
      {items.map((item, index) => {
        const combo = comboLabel(item);

        return (
          <View key={item.id} style={[styles.item, index > 0 && styles.rowDivider]}>
            <View style={styles.row}>
              <View style={styles.info}>
                <Text style={styles.name} numberOfLines={2}>
                  {item.productName}
                </Text>
                {combo && <Text style={styles.combo}>{combo}</Text>}
                <Text style={styles.units}>
                  {item.quantity} ×{" "}
                  {item.originalUnitPrice && (
                    <Text style={styles.original}>{formatPrice(item.originalUnitPrice)} </Text>
                  )}
                  {formatPrice(item.unitPrice)}
                </Text>
              </View>

              <Text style={styles.subtotal}>{formatPrice(item.subtotal)}</Text>
            </View>
            {renderItemFooter?.(item)}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  item: {
    gap: spacing.xs,
    paddingVertical: spacing.md,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  rowDivider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
    color: colors.textPrimary,
  },
  combo: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
  units: {
    ...tabularNums,
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
  original: {
    textDecorationLine: "line-through",
  },
  subtotal: {
    ...tabularNums,
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
  },
});
