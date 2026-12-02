/** Pestaña Favoritos: grilla de productos guardados (misma tarjeta que los listados) con quitar desde el corazón. */
import { useState } from "react";
import { Alert, FlatList, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";

import { useFavorites } from "@/features/favorites/hooks/useFavorites";
import { FavoriteCard } from "@/features/favorites/components/FavoriteCard";
import { ScreenContainer } from "@/components/layout/ScreenContainer";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton } from "@/components/Skeleton";
import { getApiErrorMessage } from "@/api/apiError";
import { useResponsive } from "@/hooks/useResponsive";
import { colors, fontSize, fontWeight, spacing, tabularNums } from "@/theme";

export function FavoritesScreen() {
  const router = useRouter();
  const responsive = useResponsive();
  const { favorites, loading, failed, refresh, toggleFavorite } = useFavorites();

  const [refreshing, setRefreshing] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const numColumns = responsive.columns({ min: 2, max: 6, target: 180 });
  const frameWidth = Math.min(responsive.width, responsive.contentMaxWidth);
  const itemWidth =
    (frameWidth - spacing.lg * 2 - responsive.gutter * (numColumns - 1)) / numColumns;

  const handleRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const handleRemove = async (productId: string) => {
    setRemovingId(productId);
    try {
      await toggleFavorite(productId);
    } catch (error) {
      Alert.alert("No se pudo actualizar", getApiErrorMessage(error, "Intenta de nuevo."));
    } finally {
      setRemovingId(null);
    }
  };

  const title = (
    <Text style={styles.title} accessibilityRole="header">
      Favoritos
      {favorites.length > 0 && <Text style={styles.count}>{`  ${favorites.length}`}</Text>}
    </Text>
  );

  if (loading && favorites.length === 0) {
    return (
      <ScreenContainer padded={false}>
        {title}
        <View style={styles.skeletonGrid}>
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} width={itemWidth} height={itemWidth * 1.45} radius="md" />
          ))}
        </View>
      </ScreenContainer>
    );
  }

  if (failed && favorites.length === 0) {
    return (
      <ScreenContainer>
        {title}
        <ErrorState message="No pudimos cargar tus favoritos." onRetry={handleRefresh} retrying={refreshing} />
      </ScreenContainer>
    );
  }

  if (favorites.length === 0) {
    return (
      <ScreenContainer>
        {title}
        <EmptyState
          icon="heart-outline"
          title="Aún no tienes favoritos"
          message="Toca el corazón de un producto para guardarlo aquí."
          action={
            <Button label="Explorar productos" onPress={() => router.push("/(user)/products")} />
          }
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer padded={false}>
      {title}

      <FlatList
        key={numColumns}
        data={favorites}
        keyExtractor={(item) => item.id}
        numColumns={numColumns}
        renderItem={({ item }) => (
          <View style={{ width: itemWidth }}>
            <FavoriteCard
              product={item.product}
              busy={removingId === item.product.id}
              onRemove={() => handleRemove(item.product.id)}
            />
          </View>
        )}
        columnWrapperStyle={numColumns > 1 ? { gap: responsive.gutter } : undefined}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshing={refreshing}
        onRefresh={handleRefresh}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  count: {
    ...tabularNums,
    fontWeight: fontWeight.regular,
    color: colors.textMuted,
  },
  skeletonGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.xl,
  },
});
