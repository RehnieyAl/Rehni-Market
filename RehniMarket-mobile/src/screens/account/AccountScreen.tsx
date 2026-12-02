/** Configuración de cuenta: foto de perfil, editar nombre, teléfono y correo, y cambiar contraseña. */
import { useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { forgotPassword, updateMe, updateMePhoto } from "@/api/authService";
import { getApiErrorMessage } from "@/api/apiError";
import { ScreenContainer } from "@/components/layout/ScreenContainer";
import { TextField } from "@/components/TextField";
import { Button } from "@/components/Button";
import { FormError } from "@/components/FormError";
import { pickImages, validateImage } from "@/utils/imageUpload";
import type { PickedImage } from "@/utils/imageUpload";
import { colors, fontSize, fontWeight, radii, spacing } from "@/theme";

export function AccountScreen() {
  const router = useRouter();
  const { user, refreshSession, logout } = useAuth();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.tell ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sendingCode, setSendingCode] = useState(false);
  const [photo, setPhoto] = useState<PickedImage | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const initial = user?.name?.charAt(0)?.toUpperCase() ?? "?";

  const startEditing = () => {
    setName(user?.name ?? "");
    setPhone(user?.tell ?? "");
    setEmail(user?.email ?? "");
    setError(null);
    setEditing(true);
  };

  const handleSave = async () => {
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 3) {
      setError("El nombre debe tener al menos 3 caracteres.");
      return;
    }
    if (!/^\d{10}$/.test(trimmedPhone)) {
      setError("El teléfono debe tener exactamente 10 dígitos.");
      return;
    }
    if (!trimmedEmail) {
      setError("Ingresa un correo electrónico válido.");
      return;
    }

    try {
      setSaving(true);
      setError(null);
      await updateMe({ fullName: trimmedName, tell: trimmedPhone, email: trimmedEmail });
      await refreshSession();
      setEditing(false);
    } catch (err) {
      setError(getApiErrorMessage(err, "No se pudo actualizar tu información."));
    } finally {
      setSaving(false);
    }
  };

  const handlePickPhoto = async () => {
    try {
      const result = await pickImages({ limit: 1, square: true });
      if (result.status === "denied") {
        Alert.alert(
          "Sin acceso a tus fotos",
          "Permite el acceso a la galería en los ajustes del teléfono para cambiar tu foto.",
        );
        return;
      }
      if (result.status !== "picked") return;

      const picked = result.images[0];
      const invalid = validateImage(picked);
      if (invalid) {
        Alert.alert("No se puede usar esta imagen", invalid);
        return;
      }
      setPhoto(picked);
    } catch {
      Alert.alert("No se pudo abrir la galería", "Intenta de nuevo.");
    }
  };

  const handleUploadPhoto = async () => {
    if (!photo) return;

    try {
      setUploadingPhoto(true);
      await updateMePhoto(photo);
      await refreshSession();
      setPhoto(null);
    } catch (err) {
      Alert.alert(
        "No se pudo actualizar la foto",
        getApiErrorMessage(err, "Intenta de nuevo."),
      );
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleChangePassword = () => {
    if (!user) return;

    const accountEmail = user.email;

    Alert.alert(
      "Cambiar contraseña",
      `Te enviaremos un código de verificación a ${accountEmail}. Cerraremos tu sesión para que crees la nueva contraseña; luego inicia sesión de nuevo.`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Continuar",
          onPress: async () => {
            try {
              setSendingCode(true);
              await forgotPassword({ email: accountEmail });
              await logout();
              router.replace({
                pathname: "/(auth)/reset-password",
                params: { email: accountEmail },
              });
            } catch (err) {
              Alert.alert(
                "No se pudo enviar el código",
                getApiErrorMessage(err, "Intenta más tarde."),
              );
            } finally {
              setSendingCode(false);
            }
          },
        },
      ],
    );
  };

  return (
    <ScreenContainer scroll maxWidth={560} edges={[]}>

      <View style={styles.avatarRow}>
        <View style={styles.avatar}>
          {photo || user?.profileImagen ? (
            <Image
              source={{ uri: photo?.uri ?? user?.profileImagen ?? undefined }}
              style={styles.avatarImage}
              contentFit="cover"
              accessibilityLabel="Foto de perfil"
            />
          ) : (
            <Text style={styles.avatarInitial}>{initial}</Text>
          )}
        </View>
        <View style={styles.avatarInfo}>
          <Text style={styles.avatarName}>{user?.name}</Text>
          <Text style={styles.avatarEmail}>{user?.email}</Text>
        </View>
      </View>

      <View style={styles.photoActions}>
        {photo ? (
          <>
            <Button
              label="Descartar"
              variant="text"
              onPress={() => setPhoto(null)}
              disabled={uploadingPhoto}
            />
            <Button
              label="Guardar foto"
              variant="outline"
              onPress={handleUploadPhoto}
              loading={uploadingPhoto}
            />
          </>
        ) : (
          <Button
            label="Cambiar foto"
            variant="outline"
            onPress={handlePickPhoto}
            icon={<Ionicons name="image-outline" size={20} color={colors.textPrimary} />}
          />
        )}
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Información personal</Text>
          {!editing && (
            <Button label="Editar" variant="text" onPress={startEditing} />
          )}
        </View>

        {editing ? (
          <View style={styles.form}>
            <FormError message={error} />

            <TextField
              label="Nombre"
              autoComplete="name"
              textContentType="name"
              icon="person-outline"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
            />
            <TextField
              label="Teléfono"
              autoComplete="tel"
              textContentType="telephoneNumber"
              icon="call-outline"
              keyboardType="number-pad"
              maxLength={10}
              value={phone}
              onChangeText={(value) => setPhone(value.replace(/[^0-9]/g, ""))}
            />
            <TextField
              label="Correo electrónico"
              autoComplete="email"
              textContentType="emailAddress"
              icon="mail-outline"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={email}
              onChangeText={setEmail}
            />

            <View style={styles.formActions}>
              <Button
                label="Cancelar"
                variant="text"
                onPress={() => setEditing(false)}
                disabled={saving}
              />
              <Button
                label="Guardar cambios"
                onPress={handleSave}
                loading={saving}
                style={styles.formAction}
              />
            </View>
          </View>
        ) : (
          <View style={styles.readRows}>
            <ReadRow label="Nombre" value={user?.name ?? "Sin registrar"} />
            <ReadRow label="Teléfono" value={user?.tell ?? "Sin registrar"} />
            <ReadRow label="Correo electrónico" value={user?.email ?? "Sin registrar"} />
          </View>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Seguridad</Text>
        <Text style={styles.cardHint}>
          Cambia tu contraseña verificando tu correo electrónico.
        </Text>
        <Button
          label="Cambiar contraseña"
          variant="outline"
          onPress={handleChangePassword}
          loading={sendingCode}
        />
      </View>
    </ScreenContainer>
  );
}

function ReadRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.readRow}>
      <Text style={styles.readLabel}>{label}</Text>
      <Text style={styles.readValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatarRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.xl,
  },
  photoActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginTop: -spacing.md,
    marginBottom: spacing.lg,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: radii.full,
    backgroundColor: colors.primaryMuted,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  avatarInitial: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.link,
  },
  avatarInfo: {
    flex: 1,
    gap: 2,
  },
  avatarName: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  avatarEmail: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  card: {
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  cardTitle: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  cardHint: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  form: {
    gap: spacing.md,
  },
  formActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  formAction: {
    flex: 1,
  },
  readRows: {
    gap: spacing.md,
  },
  readRow: {
    gap: 2,
  },
  readLabel: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
  readValue: {
    fontSize: fontSize.base,
    color: colors.textPrimary,
  },
});
