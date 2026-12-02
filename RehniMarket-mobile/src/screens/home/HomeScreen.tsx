/** Inicio (editorial): búsqueda fija, banners, accesos a catálogos, novedades, ofertas y destacados con forma propia, y garantías. */
import { useCallback, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

import { getDailyProducts } from "@/api/homeService";
import { getNewProductCards, getOfferProductCards } from "@/api/productsService";
import { BrandLogo } from "@/components/BrandLogo";
import { ErrorState } from "@/components/ErrorState";
import { SearchField } from "@/components/ui/SearchField";
import { InfoList } from "@/components/ui/InfoList";
import type { InfoItem } from "@/components/ui/InfoList";
import { BannerCarousel } from "./components/BannerCarousel";
import { CategorySection } from "./components/CategorySection";
import { HomeProductSection } from "./components/HomeProductSection";
import { useResponsive } from "@/hooks/useResponsive";
import { colors, spacing } from "@/theme";

// Mismo contenido que HomeInfoCards de la web.
const PLATFORM_INFO: InfoItem[] = [
  { icon: "lock-closed-outline", title: "Compra segura", description: "Tu información protegida" },
  { icon: "shield-checkmark-outline", title: "Empresas verificadas", description: "Vendedores confiables" },
  { icon: "sparkles-outline", title: "Variedad y calidad", description: "Las mejores marcas" },
  { icon: "chatbubbles-outline", title: "Soporte dedicado", description: "Estamos para ayudarte" },
];

type SectionId = "new" | "offers" | "daily";
const SECTION_IDS: SectionId[] = ["new", "offers", "daily"];

export function HomeScreen() {
  const router = useRouter();
  const { contentMaxWidth, isLandscape } = useResponsive();

  // Cambiar la key remonta las secciones: cada una vuelve a pedir sus datos.
  const [refreshKey, setRefreshKey] = useState(0);
  const [failed, setFailed] = useState<Partial<Record<SectionId, boolean>>>({});
  const allFailed = SECTION_IDS.every((id) => failed[id]);

  const refresh = useCallback(() => {
    setFailed({});
    setRefreshKey((key) => key + 1);
  }, []);

  const setSectionFailed = useCallback(
    (id: SectionId, value: boolean) =>
      setFailed((current) => (current[id] === value ? current : { ...current, [id]: value })),
    [],
  );
  const onNewFailed = useCallback((value: boolean) => setSectionFailed("new", value), [setSectionFailed]);
  const onOffersFailed = useCallback(
    (value: boolean) => setSectionFailed("offers", value),
    [setSectionFailed],
  );
  const onDailyFailed = useCallback(
    (value: boolean) => setSectionFailed("daily", value),
    [setSectionFailed],
  );

  const fetchNew = useCallback(() => getNewProductCards(6), []);
  const fetchOffers = useCallback(() => getOfferProductCards(4), []);
  const fetchDaily = useCallback(() => getDailyProducts(4), []);

  const frame = [styles.frame, { maxWidth: contentMaxWidth }];

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={isLandscape ? ["top", "left", "right"] : ["top"]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        // El buscador queda fijo: es la acción más frecuente y no debe obligar a volver arriba.
        stickyHeaderIndices={[1]}
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={refresh}
            tintColor={colors.textSecondary}
            colors={[colors.primary]}
            progressBackgroundColor={colors.surfaceElevated}
          />
        }
      >
        <View style={styles.row}>
          <View style={frame}>
            <BrandLogo height={28} />
          </View>
        </View>

        <View style={[styles.row, styles.stickySearch]}>
          <View style={frame}>
            <SearchField />
          </View>
        </View>

        <View style={styles.row}>
          <View key={refreshKey} style={[frame, styles.content]}>
            <BannerCarousel />
            <CategorySection />

            {allFailed ? (
              <ErrorState
                message="No pudimos cargar los productos. Revisa tu conexión."
                onRetry={refresh}
              />
            ) : null}

            {/* Novedades siempre antes que Ofertas, como en la web. */}
            <HomeProductSection
              title="Novedades"
              layout="rail"
              limit={6}
              cardKind="new"
              fetcher={fetchNew}
              onSeeAll={() => router.push("/(user)/new")}
              onFailedChange={onNewFailed}
              hideError={allFailed}
            />
            <HomeProductSection
              title="Ofertas"
              layout="grid"
              fetcher={fetchOffers}
              onSeeAll={() => router.push("/(user)/offers")}
              onFailedChange={onOffersFailed}
              hideError={allFailed}
            />
            <HomeProductSection
              title="Destacados de hoy"
              layout="list"
              fetcher={fetchDaily}
              onSeeAll={() => router.push("/(user)/products")}
              onFailedChange={onDailyFailed}
              hideError={allFailed}
            />

            <InfoList items={PLATFORM_INFO} />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxxl,
  },
  row: {
    alignItems: "center",
  },
  frame: {
    width: "100%",
    paddingHorizontal: spacing.lg,
  },
  stickySearch: {
    paddingVertical: spacing.md,
    backgroundColor: colors.background,
  },
  content: {
    gap: spacing.xl,
    paddingTop: spacing.xs,
  },
});
