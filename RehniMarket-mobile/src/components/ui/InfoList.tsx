/** Lista plana de garantías informativas (ícono, título y una línea); la usan Inicio y el detalle de producto. */
import type { ComponentProps } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { useResponsive } from "@/hooks/useResponsive";
import { colors, fontSize, fontWeight, lineHeight, spacing } from "@/theme";

export interface InfoItem {
  icon: ComponentProps<typeof Ionicons>["name"];
  title: string;
  description: string;
}

interface Props {
  items: InfoItem[];
}

export function InfoList({ items }: Props) {
  const { isTablet } = useResponsive();

  return (
    <View style={[styles.list, isTablet && styles.listWide]}>
      {items.map((item) => (
        <View key={item.title} style={[styles.item, isTablet && styles.itemWide]}>
          <Ionicons name={item.icon} size={20} color={colors.link} />
          <View style={styles.text}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.description}>{item.description}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.md,
  },
  listWide: {
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: spacing.md,
  },
  item: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
  },
  itemWide: {
    width: "50%",
    paddingRight: spacing.lg,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  description: {
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    color: colors.textSecondary,
  },
});
