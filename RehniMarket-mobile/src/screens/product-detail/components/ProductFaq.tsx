/** Preguntas frecuentes de la plataforma (pago, envío, devoluciones, cancelación) en acordeón; mismo texto que la web. */
import { useState } from "react";
import { LayoutAnimation, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { colors, fontSize, fontWeight, lineHeight, radii, spacing } from "@/theme";

// RehniMarket no tiene preguntas por producto: el bloque explica la plataforma, igual que en la web.
const FAQ: { question: string; answer: string }[] = [
  {
    question: "¿Cómo pago mi compra?",
    answer:
      "Los pagos en RehniMarket se hacen con RehniCoin, el saldo de tu billetera dentro de la plataforma. 1 RehniCoin equivale a 1 peso. Recargas tu saldo y pagas al finalizar la compra.",
  },
  {
    question: "¿Cómo sigo mi envío?",
    answer:
      "Cuando la empresa despacha tu pedido, asigna una transportadora y un número de guía. Puedes consultarlos en el detalle del pedido, en Mis pedidos.",
  },
  {
    question: "¿Puedo devolver un producto?",
    answer:
      "Sí. Si tu pedido fue entregado, entra a Mis pedidos, abre el detalle del pedido y solicita la devolución del producto indicando el motivo. La empresa vendedora revisa la solicitud y, si la aprueba, se te reintegran las RehniCoin.",
  },
  {
    question: "¿Qué pasa si cancelo un pedido?",
    answer:
      "Puedes cancelar un pedido mientras no haya entrado en preparación. Al cancelarlo se te reintegra automáticamente el total a tu billetera RehniCoin.",
  },
];

export function ProductFaq() {
  const [open, setOpen] = useState<number | null>(0);

  const toggle = (index: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpen((current) => (current === index ? null : index));
  };

  return (
    <View style={styles.section}>
      <Text style={styles.title} accessibilityRole="header">
        Preguntas frecuentes
      </Text>

      <View style={styles.group}>
        {FAQ.map((item, index) => {
          const isOpen = open === index;

          return (
            <View key={item.question} style={index > 0 && styles.divider}>
              <Pressable
                style={styles.question}
                onPress={() => toggle(index)}
                accessibilityRole="button"
                accessibilityState={{ expanded: isOpen }}
              >
                <Text style={styles.questionText}>{item.question}</Text>
                <Ionicons
                  name={isOpen ? "chevron-up" : "chevron-down"}
                  size={20}
                  color={colors.textSecondary}
                />
              </Pressable>
              {isOpen && <Text style={styles.answer}>{item.answer}</Text>}
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.md,
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  group: {
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    overflow: "hidden",
  },
  divider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  question: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  questionText: {
    flex: 1,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  answer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    color: colors.textSecondary,
  },
});
