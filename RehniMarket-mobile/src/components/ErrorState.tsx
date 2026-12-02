/** Estado de error recuperable: qué falló y el botón Reintentar; nunca se confunde con "sin datos". */
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { Button } from "@/components/Button";
import { colors, fontSize, lineHeight, spacing } from "@/theme";

interface Props {
  message?: string;
  onRetry: () => void;
  retrying?: boolean;
}

export function ErrorState({
  message = "No se pudo cargar el contenido. Revisa tu conexión e intenta de nuevo.",
  onRetry,
  retrying = false,
}: Props) {
  return (
    <View style={styles.container} accessibilityLiveRegion="polite">
      <Ionicons name="cloud-offline-outline" size={32} color={colors.textMuted} />
      <Text style={styles.text}>{message}</Text>
      <Button label="Reintentar" variant="outline" onPress={onRetry} loading={retrying} style={styles.button} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.xl,
  },
  text: {
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    color: colors.textSecondary,
    textAlign: "center",
    maxWidth: 320,
  },
  button: {
    marginTop: spacing.sm,
    minWidth: 160,
  },
});
