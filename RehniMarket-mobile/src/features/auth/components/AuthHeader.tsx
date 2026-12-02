/** Botón Atrás de las pantallas de autenticación; desde la primera pantalla cierra el grupo y vuelve al origen. */
import { Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import { colors, spacing } from "@/theme";

interface Props {
  showBack?: boolean;
}

export function AuthHeader({ showBack = true }: Props) {
  const router = useRouter();

  if (!showBack || !router.canGoBack()) {
    return null;
  }

  return (
    <Pressable
      onPress={() => router.back()}
      style={styles.backButton}
      accessibilityRole="button"
      accessibilityLabel="Volver"
    >
      <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backButton: {
    alignSelf: "flex-start",
    width: 44,
    height: 44,
    marginLeft: -spacing.sm,
    marginBottom: spacing.sm,
    alignItems: "center",
    justifyContent: "center",
  },
});
