/** Fila de filtros activos del catálogo: cada chip dice qué filtra la lista y se quita con un toque. */
import { ScrollView, Pressable, StyleSheet, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { colors, fontSize, fontWeight, radii, spacing } from "@/theme";
import type { ActiveFilter } from "../activeFilters";

interface Props {
  filters: ActiveFilter[];
  onRemove: (filter: ActiveFilter) => void;
  onClearAll: () => void;
}

export function ActiveFilterChips({ filters, onRemove, onClearAll }: Props) {
  if (filters.length === 0) return null;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.content}
      accessibilityLabel="Filtros activos"
    >
      {filters.map((filter) => (
        <Pressable
          key={filter.key}
          style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
          onPress={() => onRemove(filter)}
          accessibilityRole="button"
          accessibilityLabel={`Quitar filtro ${filter.label}`}
        >
          <Text style={styles.label} numberOfLines={1}>
            {filter.label}
          </Text>
          <Ionicons name="close" size={16} color={colors.link} />
        </Pressable>
      ))}
      {filters.length > 1 && (
        <Pressable
          style={styles.clearAll}
          onPress={onClearAll}
          accessibilityRole="button"
          hitSlop={8}
        >
          <Text style={styles.clearAllText}>Quitar todos</Text>
        </Pressable>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    alignItems: "center",
  },
  chip: {
    minHeight: 36,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingLeft: spacing.md,
    paddingRight: spacing.sm,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.link,
    backgroundColor: colors.primaryMuted,
  },
  pressed: {
    opacity: 0.7,
  },
  label: {
    maxWidth: 180,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.textPrimary,
  },
  clearAll: {
    minHeight: 36,
    justifyContent: "center",
    paddingHorizontal: spacing.xs,
  },
  clearAllText: {
    fontSize: fontSize.sm,
    color: colors.link,
  },
});
