/** Traduce los filtros del catálogo a chips legibles y removibles; lo usa la fila de filtros activos. */
import { formatPrice } from "@/utils/formatPrice";
import type { CatalogFilters } from "./components/FiltersSheet";

export interface ActiveFilter {
  key: "catalog" | "price" | "discount" | "stock";
  label: string;
  clear: Partial<CatalogFilters>;
}

export function activeFilters(filters: CatalogFilters, catalogName?: string): ActiveFilter[] {
  const result: ActiveFilter[] = [];

  if (filters.catalogId) {
    result.push({ key: "catalog", label: catalogName ?? "Categoría", clear: { catalogId: null } });
  }

  const min = filters.minPrice.trim();
  const max = filters.maxPrice.trim();
  if (min || max) {
    const label =
      min && max
        ? `${formatPrice(min)} a ${formatPrice(max)}`
        : min
          ? `Desde ${formatPrice(min)}`
          : `Hasta ${formatPrice(max)}`;
    result.push({ key: "price", label, clear: { minPrice: "", maxPrice: "" } });
  }

  if (filters.discountOnly) {
    result.push({ key: "discount", label: "En oferta", clear: { discountOnly: false } });
  }

  if (filters.inStockOnly) {
    result.push({ key: "stock", label: "Disponibles", clear: { inStockOnly: false } });
  }

  return result;
}
