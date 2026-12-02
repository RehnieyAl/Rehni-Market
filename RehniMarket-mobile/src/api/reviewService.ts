/** Servicios de reseñas: listado público, elegibilidad del comprador, crear y eliminar la propia. */
import { api } from "./client";

import type { Review, ReviewEligibility, ReviewsPaginated } from "@/types/review";

export async function getProductReviews(
  productId: string,
  page = 1,
  limit = 10,
): Promise<ReviewsPaginated> {
  const { data } = await api.get<ReviewsPaginated>(`/public/products/${productId}/reviews`, {
    params: { page, limit },
  });
  return data;
}

export async function getReviewEligibility(productId: string): Promise<ReviewEligibility> {
  const { data } = await api.get<ReviewEligibility>(`/reviews/eligibility/${productId}`);
  return data;
}

export async function createReview(
  productId: string,
  rating: number,
  comment?: string,
): Promise<Review> {
  const { data } = await api.post<Review>("/reviews", { productId, rating, comment });
  return data;
}

export async function deleteReview(reviewId: string): Promise<void> {
  await api.delete(`/reviews/${reviewId}`);
}
