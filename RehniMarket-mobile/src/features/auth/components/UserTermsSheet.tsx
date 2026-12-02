/** Hoja con los términos y condiciones del comprador; mismo texto que UserTerms de la web. */
import { StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/Button";
import { Sheet } from "@/components/ui/Sheet";
import { colors, fontSize, fontWeight, lineHeight, spacing } from "@/theme";

const SECTIONS: { title: string; body: string }[] = [
  {
    title: "1. Uso de la plataforma",
    body: "El usuario puede consultar productos, realizar compras, gestionar pedidos y utilizar las funcionalidades disponibles dentro de la plataforma.",
  },
  {
    title: "2. Información de la cuenta",
    body: "El usuario debe proporcionar información real y mantener la seguridad de sus datos de acceso.",
  },
  {
    title: "3. Compras y pedidos",
    body: "El usuario debe verificar la información del producto antes de confirmar una compra.",
  },
  {
    title: "4. Uso responsable",
    body: "Está prohibido utilizar la plataforma para actividades fraudulentas o que afecten a otros usuarios.",
  },
  {
    title: "5. Aceptación",
    body: "Al registrarte confirmas que has leído y aceptado estos términos y condiciones.",
  },
];

interface Props {
  visible: boolean;
  onClose: () => void;
}

export function UserTermsSheet({ visible, onClose }: Props) {
  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title="Términos y condiciones"
      footer={<Button label="Entendido" variant="outline" onPress={onClose} />}
    >
      <View style={styles.content}>
        <Text style={styles.body}>
          Bienvenido a RehniMarket. Al crear una cuenta como usuario aceptas los siguientes
          términos y condiciones.
        </Text>
        {SECTIONS.map((section) => (
          <View key={section.title} style={styles.section}>
            <Text style={styles.heading}>{section.title}</Text>
            <Text style={styles.body}>{section.body}</Text>
          </View>
        ))}
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
  },
  section: {
    gap: spacing.xs,
  },
  heading: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  body: {
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    color: colors.textSecondary,
  },
});
