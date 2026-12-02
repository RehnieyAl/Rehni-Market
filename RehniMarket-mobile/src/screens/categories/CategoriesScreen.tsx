/** Pestaña Explorar: buscador, acceso a todo el catálogo y lista de categorías con su imagen en la placa. */
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import { getCatalogs } from "@/api/catalogService";
import { ScreenContainer } from "@/components/layout/ScreenContainer";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton } from "@/components/Skeleton";
import { Button } from "@/components/Button";
import { ProductPlate } from "@/components/product/ProductPlate";
import { SearchField } from "@/components/ui/SearchField";
import { useApiResource } from "@/hooks/useApiResource";
import { colors, fontSize, fontWeight, lineHeight, spacing } from "@/theme";
import type { PublicCatalog } from "@/types/catalog";

export function CategoriesScreen() {
  const router = useRouter();
  const { data, loading, failed, reload } = useApiResource(getCatalogs, "categorías");
  const categories = data ?? [];

  const openCatalog = (category?: PublicCatalog) =>
    router.push(
      category
        ? {
            pathname: "/(user)/products",
            params: { catalogId: category.id, catalogName: category.name },
          }
        : "/(user)/products",
    );

  const header = (
    <View style={styles.header}>
      <Text style={styles.title} accessibilityRole="header">
        Explorar
      </Text>
      <SearchField />

      <Pressable
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}
        onPress={() => openCatalog()}
        accessibilityRole="button"
      >
        <View style={styles.allIcon}>
          <Ionicons name="grid-outline" size={22} color={colors.textPrimary} />
        </View>
        <View style={styles.rowText}>
          <Text style={styles.rowTitle}>Todo el catálogo</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
      </Pressable>

      <Text style={styles.sectionLabel}>Categorías</Text>
    </View>
  );

  return (
    <ScreenContainer padded={false}>
      <FlatList
        data={failed || loading ? [] : categories}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={header}
        ListEmptyComponent={
          failed ? (
            <ErrorState message="No se pudieron cargar las categorías." onRetry={reload} />
          ) : loading ? (
            <View style={styles.skeletons}>
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={index} height={56} radius="sm" />
              ))}
            </View>
          ) : (
            <EmptyState
              icon="grid-outline"
              message="Todavía no hay categorías publicadas."
              action={<Button label="Ver todo el catálogo" onPress={() => openCatalog()} />}
            />
          )
        }
        ItemSeparatorComponent={() => <View style={styles.divider} />}
        renderItem={({ item }) => (
          <Pressable
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            onPress={() => openCatalog(item)}
            accessibilityRole="button"
            accessibilityLabel={`${item.name}, ${item.product_count} productos`}
          >
            <ProductPlate uri={item.image_url} size="thumb" style={styles.thumb} />
            <View style={styles.rowText}>
              <Text style={styles.rowTitle} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={styles.rowMeta}>
                {item.product_count} {item.product_count === 1 ? "producto" : "productos"}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
          </Pressable>
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.md,
    marginBottom: spacing.xs,
  },
  title: {
    paddingTop: spacing.md,
    fontSize: fontSize.xl,
    lineHeight: lineHeight.xl,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  sectionLabel: {
    marginTop: spacing.md,
    fontSize: fontSize.xs,
    fontWeight: fontWeight.semibold,
    color: colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  row: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  pressed: {
    opacity: 0.7,
  },
  allIcon: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  thumb: {
    width: 48,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
    fontWeight: fontWeight.medium,
    color: colors.textPrimary,
  },
  rowMeta: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
  skeletons: {
    gap: spacing.sm,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginLeft: 48 + spacing.md,
  },
});
