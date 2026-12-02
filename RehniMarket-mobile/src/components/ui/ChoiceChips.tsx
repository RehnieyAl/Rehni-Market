/** Chips de selección única (ordenar catálogo, filtrar pedidos): seleccionado en tinte vinotinto, nunca relleno pleno. */
import { Pressable, ScrollView, StyleSheet, Text } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { haptics } from "@/utils/haptics";
import { colors, fontSize, fontWeight, radii, spacing } from "@/theme";

interface Option<T extends string> {
  value: T;
  label: string;
}

interface Props<T extends string> {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel: string;
  contentContainerStyle?: StyleProp<ViewStyle>;
}

export function ChoiceChips<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
  contentContainerStyle,
}: Props<T>) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={[styles.row, contentContainerStyle]}
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
    >
      {options.map((option) => {
        const active = option.value === value;

        return (
          <Pressable
            key={option.value}
            onPress={() => {
              if (active) return;
              haptics.selection();
              onChange(option.value);
            }}
            style={[styles.chip, active && styles.chipActive]}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
          >
            <Text style={[styles.label, active && styles.labelActive]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // Un ScrollView horizontal crece en el eje vertical si no se le impide.
  scroll: {
    flexGrow: 0,
  },
  row: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  chip: {
    minHeight: 40,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  chipActive: {
    borderColor: colors.link,
    backgroundColor: colors.primaryMuted,
  },
  label: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.textSecondary,
  },
  labelActive: {
    color: colors.textPrimary,
    fontWeight: fontWeight.semibold,
  },
});
