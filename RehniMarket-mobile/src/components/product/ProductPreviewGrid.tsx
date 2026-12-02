/** Cuadrícula fija (sin scroll propio) de tarjetas para las secciones de la Home. */
import { StyleSheet, View } from "react-native";

import { ProductCard } from "@/components/product/ProductCard";
import type { ProductCardKind } from "@/components/product/ProductCard";
import { Skeleton } from "@/components/Skeleton";
import { useResponsive } from "@/hooks/useResponsive";
import { spacing } from "@/theme";
import type { PublicProductCard } from "@/types/product";

interface Props {
  products: PublicProductCard[];
  loading?: boolean;
  skeletonCount?: number;
  outerPadding?: number;
  cardKind?: ProductCardKind;
}

export function ProductPreviewGrid({
  products,
  loading = false,
  skeletonCount = 4,
  outerPadding = spacing.lg,
  cardKind,
}: Props) {
  const { width, contentMaxWidth, gutter, columns } = useResponsive();

  const numColumns = columns({ min: 2, max: 6, target: 180 });
  const frameWidth = Math.min(width, contentMaxWidth);
  const itemWidth = (frameWidth - outerPadding * 2 - gutter * (numColumns - 1)) / numColumns;

  const items = loading ? Array.from({ length: skeletonCount }) : products;

  return (
    <View style={[styles.grid, { columnGap: gutter, rowGap: gutter }]}>
      {items.map((item, index) => (
        <View key={loading ? index : (item as PublicProductCard).id} style={{ width: itemWidth }}>
          {loading ? (
            <Skeleton height={itemWidth * 1.55} radius="md" />
          ) : (
            <ProductCard product={item as PublicProductCard} kind={cardKind} />
          )}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
});
