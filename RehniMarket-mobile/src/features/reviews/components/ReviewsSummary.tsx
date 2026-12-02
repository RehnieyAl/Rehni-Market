/** Resumen de opiniones: promedio, total y distribución por estrellas. */
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { colors, fontSize, fontWeight, radii, spacing } from "@/theme";
import type { PublicRatingDistribution } from "@/types/product";

interface Props {
  averageRating: number | null;
  reviewCount: number;
  distribution: PublicRatingDistribution;
}

const ROWS: { stars: number; key: keyof PublicRatingDistribution }[] = [
  { stars: 5, key: "five" },
  { stars: 4, key: "four" },
  { stars: 3, key: "three" },
  { stars: 2, key: "two" },
  { stars: 1, key: "one" },
];

export function ReviewsSummary({ averageRating, reviewCount, distribution }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.average}>
        <Text style={styles.averageValue}>
          {averageRating !== null ? averageRating.toFixed(1) : "0.0"}
        </Text>
        <View style={styles.stars}>
          {[1, 2, 3, 4, 5].map((star) => (
            <Ionicons
              key={star}
              name={averageRating !== null && star <= Math.round(averageRating) ? "star" : "star-outline"}
              size={14}
              color={colors.warning}
            />
          ))}
        </View>
        <Text style={styles.count}>
          {reviewCount} {reviewCount === 1 ? "opinión" : "opiniones"}
        </Text>
      </View>

      <View style={styles.bars}>
        {ROWS.map(({ stars, key }) => {
          const amount = distribution[key];
          const ratio = reviewCount > 0 ? amount / reviewCount : 0;

          return (
            <View key={key} style={styles.barRow}>
              <Text style={styles.barLabel}>{stars}</Text>
              <Ionicons name="star" size={11} color={colors.warning} />
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${Math.round(ratio * 100)}%` }]} />
              </View>
              <Text style={styles.barCount}>{amount}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: spacing.lg,
    padding: spacing.md,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  average: {
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    minWidth: 84,
  },
  averageValue: {
    fontSize: fontSize.display,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  stars: {
    flexDirection: "row",
    gap: 2,
  },
  count: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
  },
  bars: {
    flex: 1,
    gap: 6,
    justifyContent: "center",
  },
  barRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  barLabel: {
    width: 10,
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    textAlign: "right",
  },
  track: {
    flex: 1,
    height: 6,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceElevated,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: radii.full,
    backgroundColor: colors.warning,
  },
  barCount: {
    minWidth: 20,
    fontSize: fontSize.xs,
    color: colors.textMuted,
    textAlign: "right",
  },
});
