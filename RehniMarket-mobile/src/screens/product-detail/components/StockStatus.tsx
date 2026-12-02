/** Línea de disponibilidad del detalle: en stock con unidades, agotado o "elige las opciones". */
import { StyleSheet, Text, View } from "react-native";

import { colors, fontSize, fontWeight, radii, spacing, tabularNums } from "@/theme";

interface Props {
  requiresVariant: boolean;
  hasChosenVariant: boolean;
  anyVariantInStock: boolean;
  stock: number;
}

type Status = "available" | "outOfStock" | "chooseOptions";

export function StockStatus({ requiresVariant, hasChosenVariant, anyVariantInStock, stock }: Props) {
  const status: Status =
    requiresVariant && !hasChosenVariant
      ? anyVariantInStock
        ? "chooseOptions"
        : "outOfStock"
      : stock > 0
        ? "available"
        : "outOfStock";

  const config: Record<Status, { color: string; label: string }> = {
    available: {
      color: colors.stock,
      label: `${stock} ${stock === 1 ? "unidad disponible" : "unidades disponibles"}`,
    },
    outOfStock: { color: colors.offer, label: "Agotado" },
    chooseOptions: { color: colors.textMuted, label: "Elige las opciones para ver el stock" },
  };

  const current = config[status];

  return (
    <View style={styles.row} accessibilityLiveRegion="polite">
      <View style={[styles.dot, { backgroundColor: current.color }]} />
      <Text style={[styles.label, status !== "chooseOptions" && { color: current.color }]}>
        {current.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radii.full,
  },
  label: {
    ...tabularNums,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.textSecondary,
  },
});
