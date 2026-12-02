/** Fila compacta de producto (miniatura en placa, nombre, precio, tienda) para listas cortas como Novedades. */
import { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";

import { PriceBlock } from "@/components/product/PriceBlock";
import { ProductPlate } from "@/components/product/ProductPlate";
import { colors, fontSize, lineHeight, spacing } from "@/theme";
import type { PublicProductCard } from "@/types/product";

interface Props {
  product: PublicProductCard;
}

export const ProductRow = memo(function ProductRow({ product }: Props) {
  const router = useRouter();
  const hasDiscount = product.discount_enabled && product.discount_percentage !== null;

  return (
    <Pressable
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      onPress={() => router.push({ pathname: "/(user)/product/[id]", params: { id: product.id } })}
      accessibilityRole="button"
      accessibilityLabel={product.name}
    >
      <ProductPlate uri={product.image} size="thumb" recyclingKey={product.id} style={styles.thumb} />

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        <PriceBlock
          price={product.price}
          finalPrice={product.final_price}
          discountEnabled={hasDiscount}
          discountPercentage={product.discount_percentage}
        />
        <Text style={styles.meta} numberOfLines={1}>
          {product.company_name}
        </Text>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  pressed: {
    opacity: 0.85,
  },
  thumb: {
    width: 72,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    color: colors.textPrimary,
  },
  meta: {
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    color: colors.textMuted,
  },
});
