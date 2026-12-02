/** Búsqueda de productos: el campo es el header (con Atrás), debounce de 2 caracteres y resultados paginados. */
import { useCallback, useEffect, useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import { getPublicProducts, toProductPage } from "@/api/productsService";
import { ProductGrid } from "@/components/product/ProductGrid";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/Button";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { colors, fontSize, radii, spacing } from "@/theme";

const DEBOUNCE_MS = 350;
const MIN_QUERY_LENGTH = 2;

export function SearchScreen() {
  const router = useRouter();

  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setQuery(input.trim()), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [input]);

  const active = query.length >= MIN_QUERY_LENGTH;

  const fetchPage = useCallback(
    (page: number) => {
      if (!active) {
        return Promise.resolve({ page: 1, total: 0, total_pages: 0, items: [] });
      }
      return getPublicProducts({ search: query, page, limit: 24, sort: "relevance" }).then(
        toProductPage,
      );
    },
    [query, active],
  );

  const list = usePaginatedList(fetchPage, "búsqueda");

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.topBar}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Volver"
        >
          <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
        </Pressable>

        <View style={styles.field}>
          <Ionicons name="search-outline" size={18} color={colors.textMuted} />
          <TextInput
            keyboardAppearance="dark"
            selectionColor={colors.link}
            value={input}
            onChangeText={setInput}
            placeholder="Buscar productos"
            placeholderTextColor={colors.textMuted}
            autoFocus
            autoCorrect={false}
            returnKeyType="search"
            accessibilityLabel="Buscar productos"
            style={styles.input}
          />
          {input.length > 0 && (
            <Pressable
              onPress={() => setInput("")}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel="Borrar búsqueda"
            >
              <Ionicons name="close-circle" size={20} color={colors.textMuted} />
            </Pressable>
          )}
        </View>
      </View>

      {active ? (
        <ProductGrid
          products={list.items}
          loading={list.loading}
          failed={list.failed}
          onRetry={list.retry}
          emptyMessage={`No encontramos productos para «${query}».`}
          emptyIcon="search-outline"
          emptyAction={
            <Button
              label="Ver todo el catálogo"
              variant="outline"
              onPress={() => router.push("/(user)/products")}
            />
          }
          onEndReached={list.loadMore}
          loadingMore={list.loadingMore}
          columnOptions={{ min: 2, max: 6, target: 180 }}
        />
      ) : (
        <EmptyState icon="search-outline" message="Escribe al menos 2 letras para buscar." />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingLeft: spacing.xs,
    paddingRight: spacing.lg,
    paddingVertical: spacing.sm,
  },
  backButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  field: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    minHeight: 48,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
  },
  input: {
    flex: 1,
    fontSize: fontSize.base,
    color: colors.textPrimary,
    padding: 0,
  },
});
