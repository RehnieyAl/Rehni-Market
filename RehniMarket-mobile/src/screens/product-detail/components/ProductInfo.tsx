/** Encabezado del detalle: categoría, nombre, calificación y el precio como único elemento display. */
import { StyleSheet, Text, View } from "react-native";

import { PriceBlock } from "@/components/product/PriceBlock";
import { Rating } from "@/components/ui/Rating";
import { colors, fontSize, fontWeight, lineHeight, spacing } from "@/theme";

interface Props {
  catalogName: string;
  name: string;
  price: string;
  discountEnabled: boolean;
  discountPercentage: number | null;
  finalPrice: string;
  averageRating: number | null;
  reviewCount: number;
}

export function ProductInfo({
  catalogName,
  name,
  price,
  discountEnabled,
  discountPercentage,
  finalPrice,
  averageRating,
  reviewCount,
}: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>{catalogName}</Text>
      <Text style={styles.name} accessibilityRole="header">
        {name}
      </Text>

      <Rating value={averageRating} count={reviewCount} size="md" />

      <View style={styles.price}>
        <PriceBlock
          price={price}
          finalPrice={finalPrice}
          discountEnabled={discountEnabled}
          discountPercentage={discountPercentage}
          size="display"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  eyebrow: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.semibold,
    color: colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  name: {
    fontSize: fontSize.xl,
    lineHeight: lineHeight.xl,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  price: {
    marginTop: spacing.sm,
  },
});
