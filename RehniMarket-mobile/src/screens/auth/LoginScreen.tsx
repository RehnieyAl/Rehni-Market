/** Inicio de sesión del comprador: rechaza cuentas no `user` y, al entrar, vuelve a la pantalla de origen. */
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link, useLocalSearchParams, useRouter } from "expo-router";

import { AuthHeader } from "@/features/auth/components/AuthHeader";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useLeaveAuth } from "@/features/auth/hooks/useLeaveAuth";
import { RoleNotAllowedError } from "@/features/auth/loginAsBuyer";
import { getApiErrorDetail, getApiErrorMessage } from "@/api/apiError";
import { consumePendingSessionMessage } from "@/api/session";
import { BrandLogo } from "@/components/BrandLogo";
import { Button } from "@/components/Button";
import { TextField } from "@/components/TextField";
import { FormError } from "@/components/FormError";
import { ErrorCode } from "@/types/ErrorCode";
import { colors, fontSize, fontWeight, spacing } from "@/theme";

export default function LoginScreen() {
  const router = useRouter();
  const { email: prefilledEmail } = useLocalSearchParams<{ email?: string }>();
  const { login } = useAuth();
  const leaveAuth = useLeaveAuth();

  const [email, setEmail] = useState(prefilledEmail ?? "");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(() => consumePendingSessionMessage());

  const handleSubmit = async () => {
    setError(null);
    setLoading(true);

    try {
      await login({ email, password });
      // La acción pendiente (agregar al carrito) la reanuda la raíz al detectar la sesión.
      leaveAuth();
    } catch (err) {
      const detail = getApiErrorDetail(err);

      if (detail?.code === ErrorCode.EMAIL_NOT_VERIFIED) {
        router.push({
          pathname: "/(auth)/verify-email",
          params: {
            email,
            expiresIn: detail.expires_in != null ? String(detail.expires_in) : "",
            resendAvailableIn:
              detail.resend_available_in != null ? String(detail.resend_available_in) : "",
          },
        });
        return;
      }

      setError(
        err instanceof RoleNotAllowedError
          ? err.message
          : getApiErrorMessage(err, "No se pudo iniciar sesión."),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <AuthHeader />

          <View style={styles.brand}>
            <BrandLogo height={44} />
          </View>

          <View style={styles.card}>
            <Text style={styles.title}>Iniciar sesión</Text>
            <Text style={styles.subtitle}>Ingresa tus datos para continuar</Text>

            <View style={styles.form}>
              <FormError message={error} />

              <TextField
                label="Correo electrónico"
                autoComplete="email"
                textContentType="emailAddress"
                icon="mail-outline"
                placeholder="ejemplo@correo.com"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
              />

              <TextField
                label="Contraseña"
                autoComplete="current-password"
                textContentType="password"
                icon="lock-closed-outline"
                placeholder="••••••••"
                value={password}
                onChangeText={setPassword}
                toggleable
              />

              <Link href="/(auth)/forgot-password" style={styles.forgotLink}>
                ¿Olvidaste tu contraseña?
              </Link>

              <Button label="Ingresar" onPress={handleSubmit} loading={loading} />
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText}>¿No tienes cuenta? </Text>
              <Link href="/(auth)/register" style={styles.footerLink}>
                Regístrate
              </Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
  },
  brand: {
    alignItems: "flex-start",
    marginBottom: spacing.xl,
  },
  card: {
    gap: spacing.xs,
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  form: {
    marginTop: spacing.md,
    gap: spacing.md,
  },
  forgotLink: {
    alignSelf: "flex-end",
    fontSize: fontSize.sm,
    color: colors.link,
    fontWeight: fontWeight.medium,
  },
  footer: {
    marginTop: spacing.lg,
    flexDirection: "row",
    justifyContent: "center",
  },
  footerText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  footerLink: {
    fontSize: fontSize.sm,
    color: colors.link,
    fontWeight: fontWeight.semibold,
  },
});
