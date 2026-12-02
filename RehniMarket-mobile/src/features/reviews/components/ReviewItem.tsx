/** Una opinión de comprador: nombre, foto, estrellas, fecha y comentario. */
import { StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";

import { colors, fontSize, fontWeight, radii, spacing } from "@/theme";
import type { Review } from "@/types/review";

interface Props {
  review: Review;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("es-CO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function ReviewItem({ review }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        {review.buyerPhoto ? (
          <Image source={{ uri: review.buyerPhoto }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarFallback]}>
            <Text style={styles.avatarInitial}>
              {review.buyerName.charAt(0).toUpperCase() || "?"}
            </Text>
          </View>
        )}

        <View style={styles.meta}>
          <Text style={styles.name} numberOfLines={1}>
            {review.buyerName}
          </Text>
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Ionicons
                key={star}
                name={star <= review.rating ? "star" : "star-outline"}
                size={12}
                color={colors.warning}
              />
            ))}
            <Text style={styles.date}>{formatDate(review.createdAt)}</Text>
          </View>
        </View>
      </View>

      {review.comment ? <Text style={styles.comment}>{review.comment}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: radii.full,
  },
  avatarFallback: {
    backgroundColor: colors.primaryMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitial: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold,
    color: colors.link,
  },
  meta: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
  },
  starsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  date: {
    marginLeft: spacing.xs,
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
  comment: {
    fontSize: fontSize.sm,
    lineHeight: 20,
    color: colors.textSecondary,
  },
});
