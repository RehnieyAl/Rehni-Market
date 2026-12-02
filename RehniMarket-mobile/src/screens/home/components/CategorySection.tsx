/** Accesos a catálogos en Inicio: los cuatro primeros que ordena el administrador, con su imagen (o la foto de un producto suyo) y el acceso a Explorar. */
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";

import { getCatalogs } from "@/api/catalogService";
import { getPublicProducts } from "@/api/productsService";
import { ProductPlate } from "@/components/product/ProductPlate";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Skeleton } from "@/components/Skeleton";
import { useApiResource } from "@/hooks/useApiResource";
import { useResponsive } from "@/hooks/useResponsive";
import { colors, fontSize, fontWeight, radii, spacing } from "@/theme";
import type { PublicCatalog } from "@/types/catalog";

const HOME_CATALOG_LIMIT = 4;

interface HomeCatalog {
  catalog: PublicCatalog;
  imageUrl: string | null;
}

// Sin imagen oficial (hoy la mayoría), el acceso muestra la foto real de un producto disponible
// del catálogo en la placa: contenido del dominio, nunca una imagen inventada.
async function loadHomeCatalogs(): Promise<HomeCatalog[]> {
  // El backend ya entrega los catálogos por display_order (lo define el administrador), igual que la web.
  const catalogs = (await getCatalogs()).slice(0, HOME_CATALOG_LIMIT);

  return Promise.all(
    catalogs.map(async (catalog) => {
      if (catalog.image_url || catalog.product_count === 0) {
        return { catalog, imageUrl: catalog.image_url };
      }
      try {
        const { products } = await getPublicProducts({
          catalogId: catalog.id,
          inStock: true,
          limit: 1,
        });
        return { catalog, imageUrl: products[0]?.image ?? null };
      } catch {
        return { catalog, imageUrl: null };
      }
    }),
  );
}

// Sin error visible: si fallan, Explorar ofrece las mismas categorías con su propio Reintentar.
export function CategorySection() {
  const router = useRouter();
  const { width, contentMaxWidth, gutter, isTablet } = useResponsive();
  const { data, loading } = useApiResource(loadHomeCatalogs, "categorías de Inicio");
  const catalogs = data ?? [];

  if (!loading && catalogs.length === 0) return null;

  const columns = isTablet ? HOME_CATALOG_LIMIT : 2;
  const frameWidth = Math.min(width, contentMaxWidth) - spacing.lg * 2;
  const tileWidth = (frameWidth - gutter * (columns - 1)) / columns;

  const openCatalog = (catalog: PublicCatalog) =>
    router.push({
      pathname: "/(user)/products",
      params: { catalogId: catalog.id, catalogName: catalog.name },
    });

  return (
    <View style={styles.section}>
      <SectionHeader
        title="Explorar categorías"
        actionLabel={loading ? undefined : "Ver todas"}
        onPressAction={() => router.navigate("/(user)/(tabs)/categories")}
      />

      <View style={[styles.grid, { columnGap: gutter, rowGap: gutter }]}>
        {loading
          ? Array.from({ length: HOME_CATALOG_LIMIT }).map((_, index) => (
              <View key={index} style={{ width: tileWidth, gap: spacing.sm }}>
                <Skeleton height={tileWidth * 0.75} radius="md" />
                <Skeleton width="60%" height={14} />
              </View>
            ))
          : catalogs.map(({ catalog, imageUrl }) => (
              <Pressable
                key={catalog.id}
                style={({ pressed }) => [
                  styles.tile,
                  { width: tileWidth },
                  pressed && styles.pressed,
                ]}
                onPress={() => openCatalog(catalog)}
                accessibilityRole="button"
                accessibilityLabel={`Categoría ${catalog.name}, ${catalog.product_count} productos`}
              >
                <ProductPlate uri={imageUrl} aspectRatio={4 / 3} recyclingKey={catalog.id} />
                <View style={styles.caption}>
                  <Text style={styles.name} numberOfLines={1}>
                    {catalog.name}
                  </Text>
                  <Text style={styles.count}>
                    {catalog.product_count.toLocaleString("es-CO")}{" "}
                    {catalog.product_count === 1 ? "producto" : "productos"}
                  </Text>
                </View>
              </Pressable>
            ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.md,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  tile: {
    gap: spacing.sm,
    borderRadius: radii.md,
  },
  pressed: {
    opacity: 0.7,
  },
  caption: {
    gap: 2,
  },
  name: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  count: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
  },
});
