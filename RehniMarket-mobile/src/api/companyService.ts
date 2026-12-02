/** Servicios del perfil público de una tienda: datos, reputación y productos publicados. */
import { api } from "./client";

import type { CompanyRating, PublicCompanyProducts, PublicCompanyProfile } from "@/types/company";

export async function getPublicCompany(companyId: string): Promise<PublicCompanyProfile> {
  const { data } = await api.get<PublicCompanyProfile>(`/public/company/${companyId}`);
  return data;
}

export async function getCompanyRating(companyId: string): Promise<CompanyRating> {
  const { data } = await api.get<CompanyRating>(`/public/company/${companyId}/rating`);
  return data;
}

export async function getCompanyProducts(
  companyId: string,
  page = 1,
  limit = 12,
): Promise<PublicCompanyProducts> {
  const { data } = await api.get<PublicCompanyProducts>(`/public/company/${companyId}/products`, {
    params: { page, limit },
  });
  return data;
}
