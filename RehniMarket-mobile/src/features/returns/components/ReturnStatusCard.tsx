/** Estado de la devolución de un ítem: badge, motivo, respuesta de la tienda y reembolso. */
import { StyleSheet, Text, View } from "react-native";

import { Badge } from "@/components/ui/Badge";
import { formatPrice } from "@/utils/formatPrice";
import { colors, fontSize, fontWeight, radii, spacing } from "@/theme";
import type { OrderItemReturn } from "@/types/order";

import { RETURN_STATUS_LABEL, RETURN_STATUS_TONE } from "../returnStatus";

interface Props {
  data: OrderItemReturn;
}

export function ReturnStatusCard({ data }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>Devolución</Text>
        <Badge tone={RETURN_STATUS_TONE[data.status]} label={RETURN_STATUS_LABEL[data.status]} dot />
      </View>
      <Text style={styles.text}>Motivo: {data.reason}</Text>
      {data.companyResponse ? (
        <Text style={styles.text}>Respuesta de la tienda: {data.companyResponse}</Text>
      ) : null}
      {data.status === "approved" && data.refundAmount ? (
        <Text style={styles.refund}>
          Reembolso a RehniCoin: {formatPrice(data.refundAmount)}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 4,
    padding: spacing.sm,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceSunken,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
  },
  text: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
  },
  refund: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.semibold,
    color: colors.success,
  },
});
