/** Opiniones del detalle de producto: resumen, lista paginada y reseña propia (crear o eliminar). */
import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { deleteReview, getProductReviews, getReviewEligibility } from "@/api/reviewService";
import { getApiErrorMessage } from "@/api/apiError";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton } from "@/components/Skeleton";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useApiResource } from "@/hooks/useApiResource";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { colors, fontSize, fontWeight, spacing } from "@/theme";
import type { PublicRatingDistribution } from "@/types/product";

import { ReviewForm } from "./ReviewForm";
import { ReviewItem } from "./ReviewItem";
import { ReviewsSummary } from "./ReviewsSummary";

const PAGE_SIZE = 10;
const COMPACT_COUNT = 3;

interface Props {
  productId: string;
  averageRating: number | null;
  reviewCount: number;
  distribution: PublicRatingDistribution;
}

export function ReviewsSection({ productId, averageRating, reviewCount, distribution }: Props) {
  const { isUser } = useAuth();
  const [expanded, setExpanded] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchPage = useCallback(
    (page: number) => getProductReviews(productId, page, PAGE_SIZE),
    [productId],
  );
  const reviews = usePaginatedList(fetchPage, "reseñas");

  const fetchEligibility = useCallback(
    () => (isUser ? getReviewEligibility(productId) : Promise.resolve(null)),
    [isUser, productId],
  );
  const eligibility = useApiResource(fetchEligibility, "elegibilidad de reseña");

  const handleChanged = () => {
    setExpanded(true);
    reviews.refresh();
    eligibility.reload();
  };

  const myReviewId = eligibility.data?.my_review_id ?? null;

  const handleDelete = () => {
    if (!myReviewId) return;

    Alert.alert("Eliminar reseña", "¿Eliminar tu reseña? Esta acción no se puede deshacer.", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: async () => {
          try {
            setDeleting(true);
            await deleteReview(myReviewId);
            handleChanged();
          } catch (error) {
            Alert.alert("No se pudo eliminar", getApiErrorMessage(error, "Intenta de nuevo."));
          } finally {
            setDeleting(false);
          }
        },
      },
    ]);
  };

  const visible = expanded ? reviews.items : reviews.items.slice(0, COMPACT_COUNT);
  const hasMorePages = reviews.items.length < reviews.total;

  return (
    <View style={styles.section}>
      <Text style={styles.title}>Opiniones</Text>

      <ReviewsSummary
        averageRating={averageRating}
        reviewCount={reviewCount}
        distribution={distribution}
      />

      {eligibility.data?.can_review ? (
        <ReviewForm productId={productId} onCreated={handleChanged} />
      ) : eligibility.data?.already_reviewed ? (
        <View style={styles.ownReview}>
          <Ionicons name="checkmark-circle" size={18} color={colors.success} />
          <Text style={styles.ownReviewText}>Ya publicaste tu reseña de este producto.</Text>
          <Pressable onPress={handleDelete} disabled={deleting} hitSlop={8}>
            <Text style={styles.deleteText}>{deleting ? "Eliminando…" : "Eliminar"}</Text>
          </Pressable>
        </View>
      ) : isUser && eligibility.data ? (
        <Text style={styles.hint}>Podrás reseñar este producto una vez que te sea entregado.</Text>
      ) : null}

      {reviews.loading ? (
        <View style={styles.skeletons}>
          <Skeleton height={64} radius="md" />
          <Skeleton height={64} radius="md" />
        </View>
      ) : reviews.failed ? (
        <ErrorState message="No se pudieron cargar las opiniones." onRetry={reviews.retry} />
      ) : reviews.items.length === 0 ? (
        <Text style={styles.hint}>Este producto todavía no tiene opiniones.</Text>
      ) : (
        <View>
          {visible.map((review) => (
            <ReviewItem key={review.id} review={review} />
          ))}
        </View>
      )}

      {!reviews.loading && !expanded && reviews.total > COMPACT_COUNT && (
        <Pressable style={styles.moreButton} onPress={() => setExpanded(true)}>
          <Text style={styles.moreText}>Ver todas las opiniones ({reviews.total})</Text>
          <Ionicons name="chevron-down" size={16} color={colors.link} />
        </Pressable>
      )}

      {expanded && hasMorePages && (
        <Pressable
          style={styles.moreButton}
          onPress={reviews.loadMore}
          disabled={reviews.loadingMore}
        >
          {reviews.loadingMore ? (
            <ActivityIndicator color={colors.link} />
          ) : (
            <Text style={styles.moreText}>Cargar más opiniones</Text>
          )}
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.md,
  },
  title: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  ownReview: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  ownReviewText: {
    flex: 1,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  deleteText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    color: colors.danger,
  },
  hint: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
  },
  skeletons: {
    gap: spacing.sm,
  },
  moreButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    minHeight: 44,
  },
  moreText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    color: colors.link,
  },
});
