/** Colecciones públicas (Ofertas y Novedades) en grilla paginada; el título lo pone el header nativo. */
import { useCallback } from "react";
import { StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { getPublicNewProducts, getPublicOffers, toProductPage } from "@/api/productsService";
import { ProductGrid } from "@/components/product/ProductGrid";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { colors, fontSize, spacing } from "@/theme";

interface Props {
  variant: "offers" | "new";
}

const CONFIG = {
  offers: {
    title: "Ofertas",
    subtitle: "Productos con descuento vigente.",
    emptyMessage: "No hay ofertas disponibles en este momento.",
    fetch: getPublicOffers,
  },
  new: {
    title: "Novedades",
    subtitle: "Lo último publicado en RehniMarket.",
    emptyMessage: "No hay novedades disponibles en este momento.",
    fetch: getPublicNewProducts,
  },
} as const;

export function CollectionScreen({ variant }: Props) {
  const config = CONFIG[variant];

  const fetchPage = useCallback(
    (page: number) => config.fetch(page, 24).then(toProductPage),
    [config],
  );
  const list = usePaginatedList(fetchPage, config.title);

  return (
    <SafeAreaView style={styles.safeArea} edges={["left", "right"]}>
      <Text style={styles.subtitle}>{config.subtitle}</Text>

      <ProductGrid
        products={list.items}
        loading={list.loading}
        failed={list.failed}
        onRetry={list.retry}
        emptyMessage={config.emptyMessage}
        emptyIcon={variant === "offers" ? "pricetag-outline" : "sparkles-outline"}
        onEndReached={list.loadMore}
        loadingMore={list.loadingMore}
        refreshing={list.refreshing}
        onRefresh={list.refresh}
        columnOptions={{ min: 2, max: 6, target: 180 }}
        cardKind={variant === "new" ? "new" : "default"}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  subtitle: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.md,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
});
