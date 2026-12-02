/** Catálogo de productos: orden, filtros por categoría/precio/stock visibles como chips removibles y carga incremental. */
import { useCallback, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Stack } from "expo-router";

import { getCatalogs } from "@/api/catalogService";
import { getPublicProducts, toProductPage } from "@/api/productsService";
import { ProductGrid } from "@/components/product/ProductGrid";
import { Button } from "@/components/Button";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { FiltersSheet, EMPTY_CATALOG_FILTERS } from "./components/FiltersSheet";
import type { CatalogFilters } from "./components/FiltersSheet";
import { ActiveFilterChips } from "./components/ActiveFilterChips";
import { activeFilters } from "./activeFilters";
import { useApiResource } from "@/hooks/useApiResource";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { colors, fontSize, fontWeight, radii, spacing } from "@/theme";
import type { PublicProductsSort } from "@/types/product";

const SORT_OPTIONS: { value: PublicProductsSort; label: string }[] = [
  { value: "relevance", label: "Relevancia" },
  { value: "price_asc", label: "Menor precio" },
  { value: "price_desc", label: "Mayor precio" },
  { value: "discount", label: "Mayor descuento" },
];

interface Props {
  initialCatalogId?: string;
  initialCatalogName?: string;
}

const PAGE_SIZE = 24;

export function CatalogScreen({ initialCatalogId, initialCatalogName }: Props) {
  const { data: catalogData } = useApiResource(getCatalogs, "categorías del filtro");
  const catalogs = catalogData ?? [];
  const [sort, setSort] = useState<PublicProductsSort>("relevance");
  const [filters, setFilters] = useState<CatalogFilters>({
    ...EMPTY_CATALOG_FILTERS,
    catalogId: initialCatalogId ?? null,
  });
  const [sheetOpen, setSheetOpen] = useState(false);

  const fetchPage = useCallback(
    (page: number) =>
      getPublicProducts({
        page,
        limit: PAGE_SIZE,
        sort,
        catalogId: filters.catalogId ?? undefined,
        minPrice: filters.minPrice ? Number(filters.minPrice) : undefined,
        maxPrice: filters.maxPrice ? Number(filters.maxPrice) : undefined,
        discount: filters.discountOnly || undefined,
        inStock: filters.inStockOnly || undefined,
      }).then(toProductPage),
    [sort, filters],
  );

  const list = usePaginatedList(fetchPage, "catálogo");

  const selectedCatalogName =
    catalogs.find((catalog) => catalog.id === filters.catalogId)?.name ??
    (filters.catalogId === initialCatalogId ? initialCatalogName : undefined);

  const chips = useMemo(
    () => activeFilters(filters, selectedCatalogName),
    [filters, selectedCatalogName],
  );
  const activeFilterCount = chips.length;

  const title = selectedCatalogName ?? "Catálogo";

  return (
    <SafeAreaView style={styles.safeArea} edges={["left", "right"]}>
      <Stack.Screen
        options={{
          title,
          headerRight: () => (
            <Pressable
              onPress={() => setSheetOpen(true)}
              hitSlop={12}
              style={styles.filterButton}
              accessibilityRole="button"
              accessibilityLabel={
                activeFilterCount > 0 ? `Filtros, ${activeFilterCount} activos` : "Filtros"
              }
            >
              <Ionicons name="options-outline" size={24} color={colors.textPrimary} />
              {activeFilterCount > 0 && (
                <View style={styles.filterBadge}>
                  <Text style={styles.filterBadgeText}>{activeFilterCount}</Text>
                </View>
              )}
            </Pressable>
          ),
        }}
      />

      <View style={styles.sortWrapper}>
        <ChoiceChips
          options={SORT_OPTIONS}
          value={sort}
          onChange={setSort}
          accessibilityLabel="Ordenar por"
        />
      </View>

      {chips.length > 0 && (
        <View style={styles.activeFilters}>
          <ActiveFilterChips
            filters={chips}
            onRemove={(filter) => setFilters((current) => ({ ...current, ...filter.clear }))}
            onClearAll={() => setFilters(EMPTY_CATALOG_FILTERS)}
          />
        </View>
      )}

      {!list.loading && !list.failed && (
        <Text style={styles.count}>
          {list.total} {list.total === 1 ? "producto" : "productos"}
        </Text>
      )}

      <ProductGrid
        products={list.items}
        loading={list.loading}
        failed={list.failed}
        onRetry={list.retry}
        emptyMessage={
          activeFilterCount > 0
            ? "Ningún producto coincide con estos filtros."
            : "Todavía no hay productos publicados aquí."
        }
        emptyIcon="pricetags-outline"
        emptyAction={
          activeFilterCount > 0 ? (
            <Button
              label="Quitar filtros"
              variant="outline"
              onPress={() => setFilters(EMPTY_CATALOG_FILTERS)}
            />
          ) : undefined
        }
        onEndReached={list.loadMore}
        loadingMore={list.loadingMore}
        refreshing={list.refreshing}
        onRefresh={list.refresh}
        columnOptions={{ min: 2, max: 6, target: 180 }}
      />

      <FiltersSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        catalogs={catalogs}
        value={filters}
        onApply={(next) => {
          setFilters(next);
          setSheetOpen(false);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  filterButton: {
    padding: spacing.xs,
  },
  filterBadge: {
    position: "absolute",
    top: 0,
    right: -4,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: radii.full,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  filterBadgeText: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.bold,
    color: colors.textOnPrimary,
  },
  activeFilters: {
    paddingTop: spacing.sm,
  },
  sortWrapper: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
  },
  count: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
});
