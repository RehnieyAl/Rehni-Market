/** Perfil público de una tienda: banner, logo, verificación, reputación, antigüedad, categorías y sus productos paginados. */
import { useCallback, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { Stack } from "expo-router";

import { getCompanyProducts, getCompanyRating, getPublicCompany } from "@/api/companyService";
import { getApiErrorDetail } from "@/api/apiError";
import { toProductPage } from "@/api/productsService";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton } from "@/components/Skeleton";
import { ProductGrid } from "@/components/product/ProductGrid";
import { useRequireUser } from "@/features/auth/hooks/useRequireUser";
import { ReportSheet } from "@/features/reports/components/ReportSheet";
import { useApiResource } from "@/hooks/useApiResource";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { colors, fontSize, fontWeight, lineHeight, radii, spacing } from "@/theme";
import { ErrorCode } from "@/types/ErrorCode";
import { storeCategoryBreakdown } from "@/utils/storeCategories";

interface Props {
  companyId: string;
}

const PAGE_SIZE = 12;


export function StoreScreen({ companyId }: Props) {
  const requireUser = useRequireUser();
  const [reportOpen, setReportOpen] = useState(false);

  const fetchCompany = useCallback(() => getPublicCompany(companyId), [companyId]);
  const company = useApiResource(fetchCompany, "perfil de tienda");

  const fetchRating = useCallback(() => getCompanyRating(companyId), [companyId]);
  const rating = useApiResource(fetchRating, "reputación de tienda");

  const fetchPage = useCallback(
    (page: number) => getCompanyProducts(companyId, page, PAGE_SIZE).then(toProductPage),
    [companyId],
  );
  const products = usePaginatedList(fetchPage, "productos de la tienda");

  const notFound = getApiErrorDetail(company.error)?.code === ErrorCode.COMPANY_NOT_FOUND;

  // Como en la web, el desglose solo se muestra con el catálogo completo cargado: con páginas pendientes mentiría.
  const breakdown = useMemo(
    () =>
      products.loading || products.hasMore ? [] : storeCategoryBreakdown(products.items),
    [products.loading, products.hasMore, products.items],
  );

  if (company.loading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={["left", "right"]}>
        <View style={styles.padded}>
          <Skeleton height={120} radius="md" />
          <Skeleton width="60%" height={22} />
          <Skeleton width="40%" height={16} />
        </View>
      </SafeAreaView>
    );
  }

  if (!company.data) {
    return (
      <SafeAreaView style={styles.safeArea} edges={["left", "right"]}>
        <View style={styles.padded}>
          {notFound ? (
            <EmptyState icon="storefront-outline" message="Esta tienda no existe o ya no está disponible." />
          ) : (
            <ErrorState message="No se pudo cargar la tienda." onRetry={company.reload} />
          )}
        </View>
      </SafeAreaView>
    );
  }

  const store = company.data;
  const average = rating.data?.average_rating ?? null;
  const totalReviews = rating.data?.total_reviews ?? 0;
  const memberSince = new Date(store.created_at).toLocaleDateString("es-CO", {
    year: "numeric",
    month: "long",
  });

  const header = (
    <View style={styles.headerBlock}>
      <View style={styles.banner}>
        {store.banner_url ? (
          <Image source={{ uri: store.banner_url }} style={StyleSheet.absoluteFill} contentFit="cover" />
        ) : null}
      </View>

      <View style={styles.identity}>
        <View style={styles.logo}>
          {store.logo_url ? (
            <Image source={{ uri: store.logo_url }} style={StyleSheet.absoluteFill} contentFit="cover" />
          ) : (
            <Ionicons name="storefront-outline" size={28} color={colors.textMuted} />
          )}
        </View>

        <View style={styles.identityText}>
          <View style={styles.nameRow}>
            <Text style={styles.name} numberOfLines={2}>
              {store.name}
            </Text>
            {store.is_verified && (
              <Ionicons name="checkmark-circle" size={18} color={colors.link} />
            )}
          </View>
          {store.is_verified && <Text style={styles.verified}>Tienda verificada</Text>}
        </View>
      </View>

      <View style={styles.reputationRow}>
        {average !== null && <Ionicons name="star" size={14} color={colors.warning} />}
        <Text style={styles.reputation}>
          {average !== null ? `${average.toFixed(1)} ` : ""}
          ({totalReviews} {totalReviews === 1 ? "opinión" : "opiniones"})
        </Text>
      </View>

      <Text style={styles.memberSince}>
        {store.total_products} {store.total_products === 1 ? "producto publicado" : "productos publicados"}
        {", en RehniMarket desde "}
        {memberSince}
      </Text>

      {store.description ? (
        <Text style={styles.description}>{store.description}</Text>
      ) : (
        <Text style={styles.memberSince}>Esta tienda todavía no agregó una descripción.</Text>
      )}

      {breakdown.length > 0 && (
        <View style={styles.categories} accessibilityLabel="Categorías de la tienda">
          {breakdown.map((category) => (
            <View key={category.name} style={styles.categoryChip}>
              <Text style={styles.categoryText}>
                {category.name} ({category.count})
              </Text>
            </View>
          ))}
        </View>
      )}

      <Pressable
        style={styles.reportLink}
        onPress={() => requireUser() && setReportOpen(true)}
        accessibilityRole="button"
      >
        <Ionicons name="flag-outline" size={14} color={colors.textMuted} />
        <Text style={styles.reportText}>Denunciar tienda</Text>
      </Pressable>

      <Text style={styles.sectionTitle} accessibilityRole="header">
        Productos
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={["left", "right"]}>
      <Stack.Screen options={{ title: store.name }} />

      <ProductGrid
        header={header}
        products={products.items}
        loading={products.loading}
        failed={products.failed}
        onRetry={products.retry}
        emptyMessage="Esta tienda todavía no tiene productos publicados."
        emptyIcon="storefront-outline"
        onEndReached={products.loadMore}
        loadingMore={products.loadingMore}
        refreshing={products.refreshing}
        onRefresh={products.refresh}
        columnOptions={{ min: 2, max: 6, target: 180 }}
      />

      <ReportSheet
        visible={reportOpen}
        onClose={() => setReportOpen(false)}
        targetType="company"
        targetId={store.id}
        targetName={store.name}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  padded: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  headerBlock: {
    gap: spacing.md,
    paddingBottom: spacing.md,
  },
  banner: {
    height: 120,
    borderRadius: radii.md,
    overflow: "hidden",
    backgroundColor: colors.surface,
  },
  identity: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginTop: -36,
    paddingHorizontal: spacing.md,
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: radii.full,
    borderWidth: 3,
    borderColor: colors.background,
    backgroundColor: colors.surfaceElevated,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  identityText: {
    flex: 1,
    marginTop: 36,
    gap: 2,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  name: {
    flexShrink: 1,
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  verified: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
  },
  reputationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  reputation: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  description: {
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    color: colors.textSecondary,
  },
  memberSince: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
  categories: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  categoryChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryText: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
  },
  reportLink: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 4,
    minHeight: 44,
  },
  reportText: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
  sectionTitle: {
    marginTop: spacing.sm,
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
});
