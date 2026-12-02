/** Línea de IVA bajo el precio: valor del impuesto y total con IVA en cifras tabulares, o "IVA no aplica". */
import { StyleSheet, Text } from "react-native";

import { formatPrice } from "@/utils/formatPrice";
import { colors, fontSize, fontWeight, lineHeight, tabularNums } from "@/theme";

interface Props {
  appliesTax: boolean;
  taxRate: string;
  taxAmount: string;
  priceWithTax: string;
}

export function ProductTaxLine({ appliesTax, taxRate, taxAmount, priceWithTax }: Props) {
  if (!appliesTax) {
    return <Text style={styles.line}>IVA no aplica</Text>;
  }

  const ratePercent = Math.round(Number(taxRate) * 100);

  return (
    <Text style={styles.line}>
      + IVA {ratePercent}% {formatPrice(taxAmount)} ·{" "}
      <Text style={styles.total}>{formatPrice(priceWithTax)} con IVA</Text>
    </Text>
  );
}

const styles = StyleSheet.create({
  line: {
    ...tabularNums,
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    color: colors.textSecondary,
  },
  total: {
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
  },
});
