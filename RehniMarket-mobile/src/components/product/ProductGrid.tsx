/** Cuadrícula responsive de tarjetas de producto con estados de carga, vacío, error y paginación. */
import type { ReactElement, ReactNode } from "react";
import { ActivityIndicator, FlatList, ScrollView, StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { ProductCard } from "@/components/product/ProductCard";
import type { ProductCardKind } from "@/components/product/ProductCard";
import { Skeleton } from "@/components/Skeleton";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { useResponsive } from "@/hooks/useResponsive";
import { colors, spacing } from "@/theme";
import type { PublicProductCard } from "@/types/product";

// Sin contenedor alrededor de cada tarjeta, el aire entre filas es lo que separa los productos.
const ROW_GAP = spacing.xl;

interface ColumnOptions {
  min?: number;
  max?: number;
  target?: number;
}

interface Props {
  products: PublicProductCard[];
  loading?: boolean;
  failed?: boolean;
  onRetry?: () => void;
  emptyMessage?: string;
  emptyIcon?: keyof typeof Ionicons.glyphMap;
  emptyAction?: ReactNode;
  header?: ReactElement | null;
  onEndReached?: () => void;
  loadingMore?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  columnOptions?: ColumnOptions;
  skeletonCount?: number;
  paddingHorizontal?: number;
  paddingBottom?: number;
  style?: StyleProp<ViewStyle>;
  cardKind?: ProductCardKind;
}

export function ProductGrid({
  products,
  loading = false,
  failed = false,
  onRetry,
  emptyMessage = "No hay productos para mostrar.",
  emptyIcon = "cube-outline",
  emptyAction,
  header = null,
  onEndReached,
  loadingMore = false,
  refreshing,
  onRefresh,
  columnOptions,
  skeletonCount = 6,
  paddingHorizontal,
  paddingBottom = spacing.xxl,
  style,
  cardKind,
}: Props) {
  const responsive = useResponsive();
  const { width, contentMaxWidth, gutter } = responsive;
  const numColumns = responsive.columns(columnOptions);

  const outer = paddingHorizontal ?? spacing.lg;
  const frameWidth = Math.min(width, contentMaxWidth);
  const itemWidth = (frameWidth - outer * 2 - gutter * (numColumns - 1)) / numColumns;

  const frameStyle: StyleProp<ViewStyle> = [
    styles.frame,
    { maxWidth: contentMaxWidth },
    style,
  ];

  const showState = !loading && (failed || products.length === 0);

  if (loading || showState) {
    return (
      <View style={frameStyle}>
        <ScrollView
          contentContainerStyle={[styles.stateContent, { paddingHorizontal: outer, paddingBottom }]}
          showsVerticalScrollIndicator={false}
        >
          {header}

          {loading ? (
            <View style={[styles.grid, { columnGap: gutter, rowGap: ROW_GAP }]}>
              {Array.from({ length: skeletonCount }).map((_, index) => (
                <View key={index} style={{ width: itemWidth }}>
                  <Skeleton height={itemWidth * 1.55} radius="md" />
                </View>
              ))}
            </View>
          ) : failed ? (
            <ErrorState message="No se pudieron cargar los productos." onRetry={onRetry ?? (() => {})} />
          ) : (
            <EmptyState icon={emptyIcon} message={emptyMessage} action={emptyAction} />
          )}
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={frameStyle}>
      <FlatList
        key={numColumns}
        data={products}
        keyExtractor={(item) => item.id}
        numColumns={numColumns}
        renderItem={({ item }) => (
          <View style={{ width: itemWidth }}>
            <ProductCard product={item} kind={cardKind} />
          </View>
        )}
        ListHeaderComponent={header ?? undefined}
        columnWrapperStyle={numColumns > 1 ? { gap: gutter } : undefined}
        contentContainerStyle={{
          gap: ROW_GAP,
          paddingHorizontal: outer,
          paddingBottom,
        }}
        showsVerticalScrollIndicator={false}
        onEndReached={onEndReached}
        onEndReachedThreshold={0.4}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={7}
        refreshing={refreshing}
        onRefresh={onRefresh}
        ListFooterComponent={
          loadingMore ? (
            <ActivityIndicator style={styles.footer} color={colors.textSecondary} />
          ) : undefined
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    flex: 1,
    width: "100%",
    alignSelf: "center",
  },
  stateContent: {
    flexGrow: 1,
    gap: spacing.lg,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  footer: {
    paddingVertical: spacing.lg,
  },
});
