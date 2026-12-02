/** Precio de producto en cifras tabulares: final en blanco y, con descuento, el tachado y el porcentaje en color de oferta. */
import { StyleSheet, Text, View } from "react-native";

import { formatPrice } from "@/utils/formatPrice";
import { colors, fontSize, fontWeight, lineHeight, spacing, tabularNums } from "@/theme";

interface Props {
  price: string;
  finalPrice: string;
  discountEnabled: boolean;
  discountPercentage: number | null;
  size?: "md" | "display";
  showPercentage?: boolean;
}

export function PriceBlock({
  price,
  finalPrice,
  discountEnabled,
  discountPercentage,
  size = "md",
  showPercentage = true,
}: Props) {
  const priceStyle = [styles.price, size === "display" ? styles.display : styles.md];

  if (!discountEnabled) {
    return <Text style={priceStyle}>{formatPrice(price)}</Text>;
  }

  return (
    <View style={styles.row}>
      <Text style={priceStyle}>{formatPrice(finalPrice)}</Text>
      <Text style={styles.original} accessibilityLabel={`Antes ${formatPrice(price)}`}>
        {formatPrice(price)}
      </Text>
      {showPercentage && discountPercentage !== null && (
        <Text style={styles.percentage}>-{discountPercentage}%</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "baseline",
    columnGap: spacing.sm,
  },
  price: {
    ...tabularNums,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  md: {
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
  },
  display: {
    fontSize: fontSize.display,
    lineHeight: lineHeight.display,
  },
  original: {
    ...tabularNums,
    fontSize: fontSize.xs,
    color: colors.textMuted,
    textDecorationLine: "line-through",
  },
  percentage: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.bold,
    color: colors.offer,
  },
});
