/** Recibo: montos alineados a la derecha en cifras tabulares, línea fina y total; gramática compartida por Carrito, Checkout y Pedido. */
import { StyleSheet, Text, View } from "react-native";

import { colors, fontSize, fontWeight, lineHeight, spacing, tabularNums } from "@/theme";

export interface ReceiptLine {
  label: string;
  value: string;
  tone?: "default" | "positive" | "negative";
}

interface Props {
  lines: ReceiptLine[];
  total?: { label: string; value: string };
}

export function Receipt({ lines, total }: Props) {
  return (
    <View style={styles.container}>
      {lines.map((line) => (
        <View key={line.label} style={styles.row}>
          <Text style={styles.label}>{line.label}</Text>
          <Text
            style={[
              styles.value,
              line.tone === "positive" && styles.positive,
              line.tone === "negative" && styles.negative,
            ]}
          >
            {line.value}
          </Text>
        </View>
      ))}

      {total && (
        <View style={[styles.row, styles.totalRow]} accessible accessibilityLabel={`${total.label}: ${total.value}`}>
          <Text style={styles.totalLabel}>{total.label}</Text>
          <Text style={styles.totalValue}>{total.value}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  label: {
    flexShrink: 1,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    color: colors.textSecondary,
  },
  value: {
    ...tabularNums,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    color: colors.textPrimary,
  },
  positive: {
    color: colors.success,
  },
  negative: {
    color: colors.offer,
  },
  totalRow: {
    marginTop: spacing.xs,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.borderStrong,
  },
  totalLabel: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
  },
  totalValue: {
    ...tabularNums,
    fontSize: fontSize.xl,
    lineHeight: lineHeight.xl,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
});
