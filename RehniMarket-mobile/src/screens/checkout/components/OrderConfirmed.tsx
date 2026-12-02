/** Momento de éxito único de la app: compra confirmada con check animado, haptic de éxito, referencia, total y siguiente paso. */
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { ZoomIn } from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";

import { Button } from "@/components/Button";
import { Receipt } from "@/components/ui/Receipt";
import { formatPrice } from "@/utils/formatPrice";
import { haptics } from "@/utils/haptics";
import { colors, fontSize, fontWeight, lineHeight, radii, spacing } from "@/theme";
import type { CheckoutSummary } from "@/types/checkout";

interface Props {
  result: CheckoutSummary;
  onViewOrders: () => void;
  onKeepShopping: () => void;
}

export function OrderConfirmed({ result, onViewOrders, onKeepShopping }: Props) {
  const single = result.orders.length === 1 ? result.orders[0] : null;

  useEffect(() => {
    haptics.success();
  }, []);

  return (
    <View style={styles.container}>
      <Animated.View entering={ZoomIn.duration(300)} style={styles.check}>
        <Ionicons name="checkmark" size={40} color={colors.success} />
      </Animated.View>

      <Text style={styles.title} accessibilityRole="header">
        Compra confirmada
      </Text>
      <Text style={styles.text}>
        {single
          ? `Pedido ${single.reference}. Te avisaremos por correo cuando la tienda lo envíe.`
          : `Creamos ${result.orders.length} pedidos, uno por tienda. Te avisaremos por correo cuando los envíen.`}
      </Text>

      <View style={styles.receipt}>
        <Receipt
          lines={[
            // Con varias tiendas, una línea por pedido: cada una llega por separado.
            ...(single
              ? []
              : result.orders.map((order) => ({
                  label: `${order.companyName} (${order.reference})`,
                  value: formatPrice(order.total),
                }))),
            { label: "Saldo RehniCoin restante", value: formatPrice(result.walletBalance) },
          ]}
          total={{ label: "Total pagado", value: formatPrice(result.total) }}
        />
      </View>

      <View style={styles.actions}>
        <Button label={single ? "Ver mi pedido" : "Ver mis pedidos"} onPress={onViewOrders} />
        <Button label="Seguir comprando" variant="text" onPress={onKeepShopping} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.xxl,
  },
  check: {
    width: 80,
    height: 80,
    borderRadius: radii.full,
    backgroundColor: colors.successMuted,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: fontSize.xl,
    lineHeight: lineHeight.xl,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
    textAlign: "center",
  },
  text: {
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    color: colors.textSecondary,
    textAlign: "center",
    maxWidth: 340,
  },
  receipt: {
    alignSelf: "stretch",
    marginTop: spacing.md,
    padding: spacing.lg,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
  },
  actions: {
    alignSelf: "stretch",
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
});
