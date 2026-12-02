/** Ítem del carrito: miniatura en placa, variante, precio unitario, aviso de stock, cantidad, subtotal y eliminar. */
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { PriceBlock } from "@/components/product/PriceBlock";
import { ProductPlate } from "@/components/product/ProductPlate";
import { QuantityStepper } from "@/components/product/QuantityStepper";
import { formatPrice } from "@/utils/formatPrice";
import { colors, fontSize, fontWeight, lineHeight, spacing, tabularNums } from "@/theme";
import { stockIssueOf } from "@/features/cart/stockIssues";
import type { CartItem } from "@/types/cart";

interface Props {
  item: CartItem;
  busy: boolean;
  onChangeQuantity: (quantity: number) => void;
  onRemove: () => void;
}

function variantLabel(item: CartItem): string | null {
  if (item.options.length > 0) {
    return item.options.map((option) => `${option.attribute}: ${option.value}`).join(" · ");
  }
  return item.color?.name ?? item.variantName;
}

export function CartItemRow({ item, busy, onChangeQuantity, onRemove }: Props) {
  const label = variantLabel(item);
  const issue = stockIssueOf(item);
  const hasDiscount = item.discountPercentage != null && item.discountPercentage > 0;

  return (
    <View style={styles.row}>
      <ProductPlate uri={item.image} size="thumb" recyclingKey={item.id} style={styles.thumb} />

      <View style={styles.info}>
        <View style={styles.topRow}>
          <View style={styles.titles}>
            <Text style={styles.name} numberOfLines={2}>
              {item.name}
            </Text>
          </View>

          <Pressable
            onPress={onRemove}
            disabled={busy}
            style={styles.removeButton}
            accessibilityRole="button"
            accessibilityLabel={`Quitar ${item.name} del carrito`}
          >
            <Ionicons name="trash-outline" size={20} color={colors.textMuted} />
          </Pressable>
        </View>

        {label && (
          <Text style={styles.variant} numberOfLines={1}>
            {label}
          </Text>
        )}

        <PriceBlock
          price={item.basePrice}
          finalPrice={item.unitPrice}
          discountEnabled={hasDiscount}
          discountPercentage={item.discountPercentage}
        />

        {issue === "out_of_stock" && (
          <Text style={styles.outOfStock}>Agotado. Elimínalo para continuar con la compra.</Text>
        )}
        {issue === "exceeds_stock" && (
          <Text style={styles.outOfStock}>
            Solo {item.availableStock === 1 ? "queda 1 unidad" : `quedan ${item.availableStock} unidades`}.
            Reduce la cantidad para continuar.
          </Text>
        )}

        <View style={styles.controls}>
          <QuantityStepper
            value={item.quantity}
            max={item.availableStock}
            onChange={onChangeQuantity}
            disabled={busy}
          />

          <Text style={styles.subtotal}>{formatPrice(item.subtotal)}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: spacing.md,
    paddingVertical: spacing.lg,
  },
  thumb: {
    width: 80,
  },
  info: {
    flex: 1,
    gap: spacing.xs,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  titles: {
    flex: 1,
  },
  name: {
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
  },
  removeButton: {
    width: 44,
    height: 44,
    marginTop: -spacing.md,
    marginRight: -spacing.md,
    alignItems: "center",
    justifyContent: "center",
  },
  variant: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  outOfStock: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.semibold,
    color: colors.offer,
  },
  controls: {
    marginTop: spacing.xs,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  subtotal: {
    ...tabularNums,
    fontSize: fontSize.base,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
});
