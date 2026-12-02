/** Historial de pedidos del comprador (lista): filtro por estado y carga incremental. */
import { useCallback, useMemo, useRef, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";

import { getMyOrders } from "@/api/orderService";
import { OrderCard } from "@/features/orders/components/OrderCard";
import { ScreenContainer } from "@/components/layout/ScreenContainer";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton } from "@/components/Skeleton";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { colors, spacing } from "@/theme";
import type { OrderStatus } from "@/types/order";

const PAGE_SIZE = 10;

type FilterKey = "all" | "pending" | "shipped" | "delivered" | "cancelled";

const FILTERS: { key: FilterKey; label: string; statuses: OrderStatus[] | null }[] = [
  { key: "all", label: "Todos", statuses: null },
  { key: "pending", label: "Pendientes", statuses: ["pending", "paid", "processing"] },
  { key: "shipped", label: "Enviados", statuses: ["shipped"] },
  { key: "delivered", label: "Entregados", statuses: ["delivered"] },
  { key: "cancelled", label: "Cancelados", statuses: ["cancelled"] },
];

export function OrdersScreen() {
  const router = useRouter();

  const [filterKey, setFilterKey] = useState<FilterKey>("all");

  const fetchPage = useCallback((page: number) => getMyOrders(page, PAGE_SIZE), []);
  const list = usePaginatedList(fetchPage, "pedidos");
  const {
    items: orders,
    loading,
    loadingMore,
    refreshing,
    failed,
    hasMore,
    loadMore,
    refresh,
    retry,
  } = list;

  // Al volver desde el detalle (p. ej. tras cancelar) el estado del pedido pudo cambiar.
  const firstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) {
        firstFocus.current = false;
        return;
      }
      refresh();
    }, [refresh]),
  );

  const activeFilter = FILTERS.find((f) => f.key === filterKey) ?? FILTERS[0];
  const filteredOrders = useMemo(() => {
    if (!activeFilter.statuses) return orders;
    return orders.filter((order) => activeFilter.statuses!.includes(order.status));
  }, [orders, activeFilter]);

  if (loading) {
    return (
      <ScreenContainer edges={[]}>
        <View style={styles.skeletons}>
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} height={56} radius="sm" />
          ))}
        </View>
      </ScreenContainer>
    );
  }

  if (failed) {
    return (
      <ScreenContainer edges={[]}>
        <ErrorState
          message="No pudimos cargar tus pedidos."
          onRetry={retry}
        />
      </ScreenContainer>
    );
  }

  if (orders.length === 0) {
    return (
      <ScreenContainer edges={[]}>
        <EmptyState
          icon="bag-handle-outline"
          title="Aún no tienes pedidos"
          message="Cuando compres, podrás seguir aquí el estado de cada pedido."
          action={
            <Button label="Explorar productos" onPress={() => router.push("/(user)/products")} />
          }
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer padded={false} edges={[]}>
      <ChoiceChips
        options={FILTERS.map((filter) => ({ value: filter.key, label: filter.label }))}
        value={filterKey}
        onChange={setFilterKey}
        accessibilityLabel="Filtrar pedidos por estado"
        contentContainerStyle={styles.tabs}
      />

      <FlatList
        data={filteredOrders}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <OrderCard order={item} />}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshing={refreshing}
        onRefresh={refresh}
        onEndReached={loadMore}
        onEndReachedThreshold={0.4}
        ListEmptyComponent={
          <EmptyState
            icon="bag-handle-outline"
            message={
              hasMore
                ? "No hay pedidos en este estado entre los más recientes."
                : "No tienes pedidos en este estado."
            }
            action={
              <Button label="Ver todos" variant="outline" onPress={() => setFilterKey("all")} />
            }
          />
        }
        ListFooterComponent={
          loadingMore ? (
            <ActivityIndicator style={styles.footer} color={colors.textSecondary} />
          ) : activeFilter.statuses && hasMore ? (
            // GET /orders no filtra por estado: el filtro solo ve las páginas ya cargadas.
            <Button label="Buscar en pedidos anteriores" variant="text" onPress={loadMore} />
          ) : undefined
        }
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  skeletons: {
    paddingTop: spacing.lg,
    gap: spacing.lg,
  },
  tabs: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
    flexGrow: 1,
  },
  footer: {
    paddingVertical: spacing.lg,
  },
});
