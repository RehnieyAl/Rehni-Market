/** Formulario para reseñar un producto entregado: estrellas obligatorias y comentario opcional. */
import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";

import { createReview } from "@/api/reviewService";
import { getApiErrorMessage } from "@/api/apiError";
import { Button } from "@/components/Button";
import { FormError } from "@/components/FormError";
import { colors, fontSize, fontWeight, radii, spacing } from "@/theme";

import { StarRatingInput } from "./StarRatingInput";

const MAX_COMMENT_LENGTH = 1000;

interface Props {
  productId: string;
  onCreated: () => void;
}

export function ReviewForm({ productId, onCreated }: Props) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (rating < 1) {
      setError("Elige una calificación de 1 a 5 estrellas.");
      return;
    }

    try {
      setSaving(true);
      setError(null);
      await createReview(productId, rating, comment.trim() || undefined);
      setRating(0);
      setComment("");
      onCreated();
    } catch (err) {
      setError(getApiErrorMessage(err, "No se pudo publicar tu reseña."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Califica este producto</Text>
      <FormError message={error} />
      <StarRatingInput value={rating} onChange={setRating} disabled={saving} />
      <TextInput
        value={comment}
        onChangeText={setComment}
        placeholder="Cuéntale a otros compradores tu experiencia (opcional)"
        placeholderTextColor={colors.textMuted}
        multiline
        maxLength={MAX_COMMENT_LENGTH}
        editable={!saving}
        keyboardAppearance="dark"
        selectionColor={colors.link}
        style={styles.input}
      />
      <Text style={styles.counter}>
        {comment.length}/{MAX_COMMENT_LENGTH}
      </Text>
      <Button label="Publicar reseña" onPress={handleSubmit} loading={saving} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  title: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
  },
  input: {
    minHeight: 96,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceSunken,
    color: colors.textPrimary,
    fontSize: fontSize.sm,
    textAlignVertical: "top",
  },
  counter: {
    alignSelf: "flex-end",
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
});
