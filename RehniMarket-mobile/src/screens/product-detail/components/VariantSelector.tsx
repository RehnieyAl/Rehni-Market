/** Selector de variantes por ejes (color, talla…): marca combinaciones agotadas o inexistentes. */
import { Pressable, StyleSheet, Text, View } from "react-native";

import { deriveVariantAxes, isOptionAvailable } from "@/utils/variantAxes";
import { colors, fontSize, fontWeight, radii, spacing } from "@/theme";
import type { PublicProductVariant } from "@/types/product";
import { haptics } from "@/utils/haptics";

interface Props {
  variants: PublicProductVariant[];
  selected: Record<string, string>;
  onChange: (attributeName: string, value: string) => void;
}

export function VariantSelector({ variants, selected, onChange }: Props) {
  const axes = deriveVariantAxes(variants);

  if (axes.length === 0) return null;

  return (
    <View style={styles.container}>
      {axes.map((axis) => {
        const chosen = selected[axis.name];

        return (
          <View key={axis.name} style={styles.axis}>
            <Text style={styles.axisTitle}>
              {axis.name}
              {chosen ? <Text style={styles.axisValue}>{`: ${chosen}`}</Text> : null}
            </Text>

            <View style={styles.values} accessibilityRole="radiogroup" accessibilityLabel={axis.name}>
              {axis.values.map(({ value, hex }) => {
                const available = isOptionAvailable(
                  variants,
                  axes,
                  selected,
                  axis.name,
                  value,
                );
                const isSelected = chosen === value;
                const select = () => {
                  if (isSelected) return;
                  haptics.selection();
                  onChange(axis.name, value);
                };

                if (axis.isColor) {
                  return (
                    <Pressable
                      key={value}
                      disabled={!available}
                      onPress={select}
                      hitSlop={4}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: isSelected, disabled: !available }}
                      accessibilityLabel={
                        available ? value : `${value} (no disponible con la selección actual)`
                      }
                      style={[
                        styles.swatch,
                        { backgroundColor: hex ?? colors.borderStrong },
                        isSelected && styles.swatchSelected,
                        !available && styles.optionDisabled,
                      ]}
                    />
                  );
                }

                return (
                  <Pressable
                    key={value}
                    disabled={!available}
                    onPress={select}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: isSelected, disabled: !available }}
                    style={[
                      styles.chip,
                      isSelected && styles.chipSelected,
                      !available && styles.optionDisabled,
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        isSelected && styles.chipTextSelected,
                        !available && styles.chipTextDisabled,
                      ]}
                    >
                      {value}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
  },
  axis: {
    gap: spacing.sm,
  },
  axisTitle: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    color: colors.textSecondary,
  },
  axisValue: {
    color: colors.textPrimary,
  },
  values: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  swatch: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    borderWidth: 3,
    borderColor: colors.background,
    outlineWidth: 1,
    outlineColor: colors.borderStrong,
  },
  swatchSelected: {
    outlineWidth: 2,
    outlineColor: colors.link,
  },
  chip: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  chipSelected: {
    borderWidth: 2,
    borderColor: colors.link,
    backgroundColor: colors.primaryMuted,
  },
  chipText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.textPrimary,
  },
  chipTextSelected: {
    fontWeight: fontWeight.semibold,
  },
  chipTextDisabled: {
    color: colors.textMuted,
    textDecorationLine: "line-through",
  },
  optionDisabled: {
    opacity: 0.4,
  },
});
