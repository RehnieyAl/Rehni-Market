/** Campo de búsqueda de Inicio y Explorar: abre la pantalla de búsqueda con el teclado listo. */
import { Pressable, StyleSheet, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import { colors, fontSize, radii, spacing } from "@/theme";

export function SearchField() {
  const router = useRouter();

  return (
    <Pressable
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}
      onPress={() => router.push("/(user)/search")}
      accessibilityRole="search"
      accessibilityLabel="Buscar productos"
    >
      <Ionicons name="search-outline" size={20} color={colors.textSecondary} />
      <Text style={styles.placeholder}>Buscar productos</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    minHeight: 48,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
  },
  pressed: {
    backgroundColor: colors.surfaceElevated,
  },
  placeholder: {
    fontSize: fontSize.base,
    color: colors.textMuted,
  },
});
