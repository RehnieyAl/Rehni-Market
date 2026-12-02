/** Pantalla para rutas privadas sin sesión: explica por qué hay que entrar, o permite reintentar si no hubo conexión. */
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import { Button } from "@/components/Button";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { colors, fontSize, fontWeight, lineHeight, spacing } from "@/theme";

interface Props {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  message: string;
  // Las pestañas no tienen header nativo y necesitan el inset superior; las pantallas
  // empujadas ya lo reciben del header, que además pone el botón Atrás.
  tab?: boolean;
}

export function RequireLoginScreen({ icon, title, message, tab = false }: Props) {
  const router = useRouter();
  const { restoreFailed, retryRestore } = useAuth();
  const [retrying, setRetrying] = useState(false);

  const handleRetry = async () => {
    setRetrying(true);
    try {
      await retryRestore();
    } finally {
      setRetrying(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={tab ? ["top"] : []}>
      <View style={styles.content}>
        <Ionicons
          name={restoreFailed ? "cloud-offline-outline" : icon}
          size={40}
          color={colors.textSecondary}
        />

        <Text style={styles.title} accessibilityRole="header">
          {restoreFailed ? "Sin conexión" : title}
        </Text>
        <Text style={styles.message}>
          {restoreFailed
            ? "No pudimos verificar tu sesión. Revisa tu conexión a internet e intenta de nuevo."
            : message}
        </Text>

        <View style={styles.actions}>
          {restoreFailed ? (
            <Button label="Reintentar" onPress={handleRetry} loading={retrying} />
          ) : (
            <>
              <Button label="Iniciar sesión" onPress={() => router.push("/(auth)/login")} />
              <Button
                label="Crear cuenta"
                variant="text"
                onPress={() => router.push("/(auth)/register")}
              />
            </>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    padding: spacing.xl,
  },
  title: {
    marginTop: spacing.sm,
    fontSize: fontSize.xl,
    lineHeight: lineHeight.xl,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
    textAlign: "center",
  },
  message: {
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    color: colors.textSecondary,
    textAlign: "center",
    maxWidth: 320,
  },
  actions: {
    alignSelf: "center",
    maxWidth: 360,
    width: "100%",
    marginTop: spacing.lg,
    gap: spacing.xs,
    alignItems: "stretch",
  },
});
