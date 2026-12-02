/** Hoja para denunciar un producto o una tienda: motivo obligatorio (máx. 150), detalle y hasta 5 imágenes de evidencia opcionales. */
import { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";

import { createReport } from "@/api/reportService";
import type { ReportTargetType } from "@/api/reportService";
import { getApiErrorMessage } from "@/api/apiError";
import { Button } from "@/components/Button";
import { FormError } from "@/components/FormError";
import { Sheet } from "@/components/ui/Sheet";
import { acceptImages, pickImages } from "@/utils/imageUpload";
import type { PickedImage } from "@/utils/imageUpload";
import { colors, fontSize, fontWeight, radii, spacing } from "@/theme";

const REASON_MAX_LENGTH = 150;
const DESCRIPTION_MAX_LENGTH = 1000;
const MAX_EVIDENCES = 5;

interface Props {
  visible: boolean;
  onClose: () => void;
  targetType: ReportTargetType;
  targetId: string;
  targetName: string;
}

export function ReportSheet({ visible, onClose, targetType, targetId, targetName }: Props) {
  const [reason, setReason] = useState("");
  const [description, setDescription] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [evidences, setEvidences] = useState<PickedImage[]>([]);
  const [evidenceError, setEvidenceError] = useState<string | null>(null);

  const reset = () => {
    setReason("");
    setDescription("");
    setError(null);
    setEvidences([]);
    setEvidenceError(null);
    onClose();
  };

  // Cerrar a mitad del envío dejaría la denuncia sin confirmar ni error visible.
  const close = () => {
    if (!sending) reset();
  };

  const handleAddEvidences = async () => {
    try {
      const result = await pickImages({ limit: MAX_EVIDENCES - evidences.length });
      if (result.status === "denied") {
        setEvidenceError("Permite el acceso a tus fotos en los ajustes del teléfono.");
        return;
      }
      if (result.status !== "picked") return;

      const merged = acceptImages(evidences, result.images, MAX_EVIDENCES);
      setEvidences(merged.images);
      setEvidenceError(merged.error);
    } catch {
      setEvidenceError("No se pudo abrir la galería.");
    }
  };

  const handleSubmit = async () => {
    if (!reason.trim()) {
      setError("Indica el motivo de la denuncia.");
      return;
    }

    try {
      setSending(true);
      setError(null);
      await createReport(
        targetType,
        targetId,
        reason.trim(),
        description.trim() || undefined,
        evidences,
      );
      reset();
      Alert.alert("Denuncia enviada", "Gracias. Nuestro equipo revisará tu reporte.");
    } catch (err) {
      setError(getApiErrorMessage(err, "No se pudo enviar la denuncia."));
    } finally {
      setSending(false);
    }
  };

  return (
    <Sheet
      visible={visible}
      onClose={close}
      title={targetType === "product" ? "Denunciar producto" : "Denunciar tienda"}
      footer={<Button label="Enviar denuncia" onPress={handleSubmit} loading={sending} />}
    >
      <View style={styles.body}>
        <Text style={styles.target} numberOfLines={2}>
          {targetName}
        </Text>
        <FormError message={error} />

        <Text style={styles.label}>Motivo</Text>
        <TextInput
          value={reason}
          onChangeText={(text) => setReason(text.slice(0, REASON_MAX_LENGTH))}
          placeholder="Ej.: producto falsificado, información engañosa…"
          placeholderTextColor={colors.textMuted}
          keyboardAppearance="dark"
          selectionColor={colors.link}
          editable={!sending}
          style={styles.input}
        />
        <Text style={styles.counter}>
          {reason.length}/{REASON_MAX_LENGTH}
        </Text>

        <Text style={styles.label}>Detalle (opcional)</Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Describe lo ocurrido"
          placeholderTextColor={colors.textMuted}
          keyboardAppearance="dark"
          selectionColor={colors.link}
          multiline
          maxLength={DESCRIPTION_MAX_LENGTH}
          editable={!sending}
          style={[styles.input, styles.multiline]}
        />

        <Text style={styles.label}>
          Evidencias (opcional)
        </Text>
        <View style={styles.evidences}>
          {evidences.map((evidence, index) => (
            <View key={`${evidence.uri}-${index}`} style={styles.evidence}>
              <Image source={{ uri: evidence.uri }} style={styles.evidenceImage} contentFit="cover" />
              <Pressable
                style={styles.evidenceRemove}
                onPress={() => setEvidences((prev) => prev.filter((_, i) => i !== index))}
                disabled={sending}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={`Quitar evidencia ${index + 1}`}
              >
                <Ionicons name="close" size={14} color={colors.textPrimary} />
              </Pressable>
            </View>
          ))}
          {evidences.length < MAX_EVIDENCES && (
            <Pressable
              style={styles.evidenceAdd}
              onPress={handleAddEvidences}
              disabled={sending}
              accessibilityRole="button"
              accessibilityLabel="Adjuntar imágenes de evidencia"
            >
              <Ionicons name="image-outline" size={20} color={colors.textSecondary} />
              <Text style={styles.evidenceAddText}>Adjuntar</Text>
            </Pressable>
          )}
        </View>
        <Text style={styles.counter}>
          {evidences.length} de {MAX_EVIDENCES}. JPEG, PNG o WEBP de hasta 5 MB.
        </Text>
        <FormError message={evidenceError} />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  body: {
    gap: spacing.sm,
  },
  target: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  label: {
    marginTop: spacing.xs,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
  },
  input: {
    minHeight: 48,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    color: colors.textPrimary,
    fontSize: fontSize.sm,
  },
  multiline: {
    minHeight: 96,
    textAlignVertical: "top",
  },
  evidences: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  evidence: {
    width: 64,
    height: 64,
    borderRadius: radii.sm,
    overflow: "hidden",
  },
  evidenceImage: {
    width: "100%",
    height: "100%",
  },
  evidenceRemove: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: radii.full,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
  },
  evidenceAdd: {
    width: 64,
    height: 64,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.borderStrong,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  evidenceAddText: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
  },
  counter: {
    alignSelf: "flex-end",
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
});
