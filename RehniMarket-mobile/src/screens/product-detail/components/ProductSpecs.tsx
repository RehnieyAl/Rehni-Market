/** Especificaciones del producto (atributos del catálogo) en filas nombre/valor, como la pestaña de la web. */
import { StyleSheet, Text, View } from "react-native";

import { colors, fontSize, fontWeight, radii, spacing } from "@/theme";
import type { PublicAttributePair } from "@/types/product";

interface Props {
  attributes: PublicAttributePair[];
}

export function ProductSpecs({ attributes }: Props) {
  if (attributes.length === 0) return null;

  return (
    <View style={styles.section}>
      <Text style={styles.title}>Especificaciones</Text>
      <View style={styles.table}>
        {attributes.map((row, index) => (
          <View
            key={`${row.attribute}-${index}`}
            style={[styles.row, index % 2 === 1 && styles.rowAlt]}
          >
            <Text style={styles.name}>{row.attribute}</Text>
            <Text style={styles.value}>{row.value}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.sm,
  },
  title: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  table: {
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
  },
  rowAlt: {
    backgroundColor: colors.surfaceSunken,
  },
  name: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.textPrimary,
  },
  value: {
    flexShrink: 1,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    textAlign: "right",
  },
});
