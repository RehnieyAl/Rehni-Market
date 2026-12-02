/** Contratos del perfil público de una tienda (FastAPI /public/company/{id}). */
import type { PublicProductsPaginated } from "./product";

export interface PublicCompanyProfile {
  id: string;
  name: string;
  description: string | null;
  logo_url: string | null;
  banner_url: string | null;
  is_verified: boolean;
  created_at: string;
  total_products: number;
}

export interface CompanyRating {
  average_rating: number | null;
  total_reviews: number;
}

export type PublicCompanyProducts = PublicProductsPaginated;
