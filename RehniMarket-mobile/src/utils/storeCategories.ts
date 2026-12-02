/** Desglose de productos de una tienda por catálogo, de mayor a menor; lo usa el perfil público de la tienda. */
import type { PublicProductCard } from "@/types/product";

export function storeCategoryBreakdown(
  products: Pick<PublicProductCard, "catalog_name">[],
): { name: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const product of products) {
    counts.set(product.catalog_name, (counts.get(product.catalog_name) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "es"));
}
