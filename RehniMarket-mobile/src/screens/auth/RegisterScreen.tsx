/** Registro de comprador: datos básicos, aceptación de términos y paso a verificación de correo. */
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Link, useRouter } from "expo-router";

import { AuthHeader } from "@/features/auth/components/AuthHeader";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { getApiErrorMessage } from "@/api/apiError";
import { BrandLogo } from "@/components/BrandLogo";
import { Button } from "@/components/Button";
import { TextField } from "@/components/TextField";
import { FormError } from "@/components/FormError";
import { UserTermsSheet } from "@/features/auth/components/UserTermsSheet";
import { colors, fontSize, fontWeight, spacing } from "@/theme";

export default function RegisterScreen() {
  const router = useRouter();
  const { register } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [tell, setTell] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit =
    fullName.trim() &&
    email.trim() &&
    tell.trim() &&
    password &&
    confirmPassword &&
    acceptedTerms;

  const handleSubmit = async () => {
    setError(null);

    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);

    try {
      const res = await register({ full_name: fullName, email, password, tell });
      router.push({
        pathname: "/(auth)/verify-email",
        params: {
          email,
          expiresIn: res?.expires_in != null ? String(res.expires_in) : "",
          resendAvailableIn:
            res?.resend_available_in != null ? String(res.resend_available_in) : "",
        },
      });
    } catch (err) {
      setError(getApiErrorMessage(err, "No se pudo crear la cuenta."));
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
            <BrandLogo height={40} />
          </View>

          <View style={styles.card}>
            <Text style={styles.title}>Crear cuenta</Text>
            <Text style={styles.subtitle}>Completa tus datos para registrarte</Text>

            <View style={styles.form}>
              <FormError message={error} />

              <TextField
                label="Nombre completo"
                autoComplete="name"
                textContentType="name"
                icon="person-outline"
                placeholder="Tu nombre"
                value={fullName}
                onChangeText={setFullName}
                autoCapitalize="words"
              />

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
                label="Teléfono"
                autoComplete="tel"
                textContentType="telephoneNumber"
                icon="call-outline"
                placeholder="Tu número de teléfono"
                value={tell}
                onChangeText={setTell}
                keyboardType="phone-pad"
              />

              <TextField
                label="Contraseña"
                autoComplete="new-password"
                textContentType="newPassword"
                icon="lock-closed-outline"
                placeholder="Mínimo 8 caracteres"
                value={password}
                onChangeText={setPassword}
                toggleable
              />

              <TextField
                label="Confirmar contraseña"
                autoComplete="new-password"
                textContentType="newPassword"
                icon="lock-closed-outline"
                placeholder="Repite tu contraseña"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                toggleable
              />

              <View style={styles.termsRow}>
                <Pressable
                  style={styles.termsCheck}
                  onPress={() => setAcceptedTerms((prev) => !prev)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: acceptedTerms }}
                  accessibilityLabel="Acepto los términos y condiciones"
                  hitSlop={8}
                >
                  <Ionicons
                    name={acceptedTerms ? "checkbox" : "square-outline"}
                    size={20}
                    color={acceptedTerms ? colors.link : colors.textMuted}
                  />
                  <Text style={styles.termsText}>Acepto los </Text>
                </Pressable>
                <Text
                  style={styles.termsLink}
                  onPress={() => setTermsOpen(true)}
                  accessibilityRole="link"
                >
                  términos y condiciones
                </Text>
              </View>

              <Button
                label="Registrarme"
                onPress={handleSubmit}
                loading={loading}
                disabled={!canSubmit}
              />
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText}>¿Ya tienes cuenta? </Text>
              <Link href="/(auth)/login" style={styles.footerLink}>
                Inicia sesión
              </Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <UserTermsSheet visible={termsOpen} onClose={() => setTermsOpen(false)} />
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
    marginBottom: spacing.lg,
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
  termsRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    minHeight: 44,
  },
  termsCheck: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  termsText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  termsLink: {
    fontSize: fontSize.sm,
    color: colors.link,
    textDecorationLine: "underline",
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
