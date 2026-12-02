/** Sección de productos de Inicio con forma propia según su contenido: riel con producto líder, grilla o lista compacta. */
import { Fragment, useEffect } from "react";
import { FlatList, StyleSheet, View } from "react-native";

import { SectionHeader } from "@/components/ui/SectionHeader";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton } from "@/components/Skeleton";
import { ProductCard } from "@/components/product/ProductCard";
import type { ProductCardKind } from "@/components/product/ProductCard";
import { ProductPreviewGrid } from "@/components/product/ProductPreviewGrid";
import { ProductRow } from "@/components/product/ProductRow";
import { useApiResource } from "@/hooks/useApiResource";
import { useResponsive } from "@/hooks/useResponsive";
import { colors, spacing } from "@/theme";
import type { PublicProductCard } from "@/types/product";

export type HomeSectionLayout = "rail" | "grid" | "list";

interface Props {
  title: string;
  fetcher: () => Promise<PublicProductCard[]>;
  onSeeAll: () => void;
  layout: HomeSectionLayout;
  limit?: number;
  cardKind?: ProductCardKind;
  // Inicio agrupa los fallos: si todas las secciones caen muestra un solo aviso de red.
  onFailedChange?: (failed: boolean) => void;
  hideError?: boolean;
}

export function HomeProductSection({
  title,
  fetcher,
  onSeeAll,
  layout,
  limit = 4,
  cardKind,
  onFailedChange,
  hideError = false,
}: Props) {
  const { data, loading, failed, reload } = useApiResource(fetcher, `sección "${title}"`);
  const products = (data ?? []).slice(0, limit);

  useEffect(() => {
    if (!loading) onFailedChange?.(failed);
  }, [loading, failed, onFailedChange]);

  if ((!loading && !failed && products.length === 0) || (failed && hideError)) {
    return null;
  }

  return (
    <View style={styles.section}>
      <SectionHeader
        title={title}
        actionLabel={!loading && !failed ? "Ver todos" : undefined}
        onPressAction={onSeeAll}
      />

      {failed ? (
        <ErrorState message={`No se pudo cargar ${title.toLowerCase()}.`} onRetry={reload} />
      ) : layout === "rail" ? (
        <OffersRail products={products} loading={loading} cardKind={cardKind} />
      ) : layout === "grid" ? (
        <ProductPreviewGrid
          products={products}
          loading={loading}
          skeletonCount={limit}
          cardKind={cardKind}
        />
      ) : (
        <CompactList products={products} loading={loading} count={limit} />
      )}
    </View>
  );
}

// El primer producto del riel es más ancho: la sección tiene un líder, no una fila de iguales.
function OffersRail({
  products,
  loading,
  cardKind,
}: {
  products: PublicProductCard[];
  loading: boolean;
  cardKind?: ProductCardKind;
}) {
  const { width, contentMaxWidth } = useResponsive();
  const frame = Math.min(width, contentMaxWidth) - spacing.lg * 2;
  const leadWidth = Math.min(frame * 0.62, 320);
  const itemWidth = Math.min(frame * 0.42, 220);

  if (loading) {
    return (
      <View style={styles.railSkeleton}>
        <Skeleton width={leadWidth} height={leadWidth * 1.45} radius="md" />
        <Skeleton width={itemWidth} height={itemWidth * 1.6} radius="md" />
      </View>
    );
  }

  return (
    <FlatList
      data={products}
      keyExtractor={(item) => item.id}
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.railBleed}
      contentContainerStyle={styles.railContent}
      renderItem={({ item, index }) => (
        <View style={{ width: index === 0 ? leadWidth : itemWidth }}>
          <ProductCard product={item} kind={cardKind} />
        </View>
      )}
    />
  );
}

function CompactList({
  products,
  loading,
  count,
}: {
  products: PublicProductCard[];
  loading: boolean;
  count: number;
}) {
  if (loading) {
    return (
      <View style={styles.listSkeleton}>
        {Array.from({ length: count }).map((_, index) => (
          <Skeleton key={index} height={72} radius="sm" />
        ))}
      </View>
    );
  }

  return (
    <View>
      {products.map((product, index) => (
        <Fragment key={product.id}>
          {index > 0 && <View style={styles.divider} />}
          <ProductRow product={product} />
        </Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.md,
  },
  railBleed: {
    marginHorizontal: -spacing.lg,
  },
  railContent: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  railSkeleton: {
    flexDirection: "row",
    gap: spacing.md,
    overflow: "hidden",
  },
  listSkeleton: {
    gap: spacing.md,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
  },
});
