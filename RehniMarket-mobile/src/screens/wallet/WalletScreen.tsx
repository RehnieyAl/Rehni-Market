/** Billetera RehniCoin (Hero): el saldo como cifra protagonista, recarga por WhatsApp e historial de movimientos. */
import { useCallback, useRef, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { getMyTransactions, getMyWallet } from "@/api/walletService";
import { RechargeSheet } from "@/features/wallet/components/RechargeSheet";
import { walletTransactionLabel } from "@/features/wallet/transactionType";
import { ScreenContainer } from "@/components/layout/ScreenContainer";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton } from "@/components/Skeleton";
import { useApiResource } from "@/hooks/useApiResource";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { formatPrice } from "@/utils/formatPrice";
import { colors, fontSize, fontWeight, lineHeight, spacing, tabularNums } from "@/theme";

const PAGE_SIZE = 10;

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("es-CO", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function WalletScreen() {
  const { user } = useAuth();

  const [rechargeOpen, setRechargeOpen] = useState(false);

  const wallet = useApiResource(getMyWallet, "saldo de la billetera");
  const fetchPage = useCallback((page: number) => getMyTransactions(page, PAGE_SIZE), []);
  const movements = usePaginatedList(fetchPage, "movimientos de la billetera");
  const balance = wallet.data?.balance ?? null;

  // El saldo cambia por compras, reembolsos o recargas hechas fuera de esta pantalla.
  const firstFocus = useRef(true);
  const { reload: reloadWallet } = wallet;
  const { refresh: refreshMovements } = movements;
  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) {
        firstFocus.current = false;
        return;
      }
      reloadWallet();
      refreshMovements();
    }, [reloadWallet, refreshMovements]),
  );

  const retryAll = () => {
    wallet.reload();
    movements.retry();
  };

  const renderHeader = () => (
    <View style={styles.headerBlock}>
      <Text style={styles.balanceLabel}>Saldo disponible</Text>
      {wallet.failed ? (
        <Text style={styles.balanceUnavailable}>No pudimos consultar tu saldo.</Text>
      ) : balance === null ? (
        <Skeleton width={200} height={34} />
      ) : (
        <Text style={styles.balanceValue} accessibilityRole="header">
          {formatPrice(balance)}
        </Text>
      )}
      <Text style={styles.subtitle}>1 RehniCoin equivale a 1 peso colombiano.</Text>

      <Button
        label="Recargar RehniCoin"
        onPress={() => setRechargeOpen(true)}
        disabled={!user}
        style={styles.rechargeButton}
      />

      <Text style={styles.sectionTitle} accessibilityRole="header">
        Movimientos
      </Text>
    </View>
  );

  return (
    <>
      <ScreenContainer padded={false} edges={[]}>
        {movements.failed ? (
          <View style={styles.loadingWrap}>
            {renderHeader()}
            <ErrorState message="No pudimos cargar tus movimientos." onRetry={retryAll} />
          </View>
        ) : movements.loading ? (
          <View style={styles.loadingWrap}>
            {renderHeader()}
            <View style={styles.skeletons}>
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} height={56} radius="md" />
              ))}
            </View>
          </View>
        ) : (
          <FlatList
            data={movements.items}
            keyExtractor={(item) => item.id}
            ListHeaderComponent={renderHeader}
            renderItem={({ item }) => {
              const negative = Number(item.amount) < 0;

              return (
                <View style={styles.txRow}>
                  <View style={styles.txInfo}>
                    <Text style={styles.txType}>{walletTransactionLabel(item.type)}</Text>
                    {item.description && (
                      <Text style={styles.txDescription} numberOfLines={2}>
                        {item.description}
                      </Text>
                    )}
                    <Text style={styles.txDate}>{formatDate(item.createdAt)}</Text>
                  </View>

                  <Text style={[styles.txAmount, negative ? styles.txNegative : styles.txPositive]}>
                    {negative ? "" : "+"}
                    {formatPrice(item.amount)}
                  </Text>
                </View>
              );
            }}
            ListEmptyComponent={
              <View style={styles.emptyWrap}>
                <EmptyState
                  icon="swap-horizontal-outline"
                  message="Aquí verás tus recargas, compras y reembolsos."
                />
              </View>
            }
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshing={movements.refreshing}
            onRefresh={retryAll}
            onEndReached={movements.loadMore}
            onEndReachedThreshold={0.4}
            ListFooterComponent={
              movements.loadingMore ? (
                <ActivityIndicator style={styles.footer} color={colors.textSecondary} />
              ) : undefined
            }
          />
        )}
      </ScreenContainer>

      <RechargeSheet
        visible={rechargeOpen}
        onClose={() => setRechargeOpen(false)}
        userName={user?.name ?? ""}
        userEmail={user?.email ?? ""}
      />
    </>
  );
}

const styles = StyleSheet.create({
  headerBlock: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    gap: spacing.xs,
  },
  balanceLabel: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  balanceValue: {
    ...tabularNums,
    fontSize: fontSize.display,
    lineHeight: lineHeight.display,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  balanceUnavailable: {
    paddingVertical: spacing.sm,
    fontSize: fontSize.base,
    color: colors.textSecondary,
  },
  subtitle: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
  rechargeButton: {
    marginTop: spacing.lg,
  },
  sectionTitle: {
    marginTop: spacing.xxl,
    marginBottom: spacing.sm,
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
  },
  loadingWrap: {
    flex: 1,
  },
  skeletons: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.sm,
  },
  listContent: {
    paddingBottom: spacing.xxl,
  },
  emptyWrap: {
    paddingHorizontal: spacing.lg,
  },
  txRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.md,
    marginHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  txInfo: {
    flex: 1,
    gap: 2,
  },
  txType: {
    fontSize: fontSize.base,
    color: colors.textPrimary,
  },
  txDescription: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  txDate: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
  txAmount: {
    ...tabularNums,
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold,
  },
  txPositive: {
    color: colors.success,
  },
  txNegative: {
    color: colors.textPrimary,
  },
  footer: {
    paddingVertical: spacing.lg,
  },
});
