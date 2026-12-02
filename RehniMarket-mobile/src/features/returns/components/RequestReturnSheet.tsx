/** Hoja para solicitar la devolución de un ítem: motivo de 5 a 500 caracteres. */
import { useState } from "react";
import { Alert, StyleSheet, Text, TextInput, View } from "react-native";

import { requestReturn } from "@/api/returnService";
import { getApiErrorDetail, getApiErrorMessage } from "@/api/apiError";
import { Button } from "@/components/Button";
import { FormError } from "@/components/FormError";
import { Sheet } from "@/components/ui/Sheet";
import { colors, fontSize, radii, spacing } from "@/theme";
import { ErrorCode } from "@/types/ErrorCode";
import type { OrderItem } from "@/types/order";

import { RETURN_REASON_MAX, RETURN_REASON_MIN } from "../returnStatus";

interface Props {
  orderId: string;
  item: OrderItem | null;
  onClose: () => void;
  onSubmitted: () => void;
}

export function RequestReturnSheet({ orderId, item, onClose, onSubmitted }: Props) {
  const [reason, setReason] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const close = () => {
    setReason("");
    setError(null);
    onClose();
  };

  const handleSubmit = async () => {
    if (!item) return;
    const trimmed = reason.trim();

    if (trimmed.length < RETURN_REASON_MIN) {
      setError(`Cuéntanos el motivo (mínimo ${RETURN_REASON_MIN} caracteres).`);
      return;
    }

    try {
      setSending(true);
      setError(null);
      await requestReturn(orderId, { orderItemId: item.id, reason: trimmed });
      close();
      onSubmitted();
      Alert.alert("Solicitud enviada", "La tienda revisará tu solicitud de devolución.");
    } catch (err) {
      const code = getApiErrorDetail(err)?.code;
      setError(
        code === ErrorCode.RETURN_ALREADY_REQUESTED
          ? "Ya existe una solicitud de devolución activa para este producto."
          : code === ErrorCode.RETURN_NOT_ELIGIBLE
            ? "Solo puedes solicitar la devolución de un pedido que ya fue entregado."
            : getApiErrorMessage(err, "No se pudo enviar la solicitud de devolución."),
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <Sheet
      visible={item !== null}
      onClose={close}
      title="Solicitar devolución"
      footer={<Button label="Enviar solicitud" onPress={handleSubmit} loading={sending} />}
    >
      <View style={styles.body}>
        {item && (
          <Text style={styles.item} numberOfLines={2}>
            {item.productName}
            {item.variantName ? ` · ${item.variantName}` : ""}
          </Text>
        )}
        <FormError message={error} />
        <TextInput
          value={reason}
          onChangeText={setReason}
          placeholder="¿Por qué quieres devolver este producto?"
          placeholderTextColor={colors.textMuted}
          keyboardAppearance="dark"
          selectionColor={colors.link}
          multiline
          maxLength={RETURN_REASON_MAX}
          editable={!sending}
          style={styles.input}
        />
        <Text style={styles.counter}>
          {reason.trim().length}/{RETURN_REASON_MAX}
        </Text>
        <Text style={styles.hint}>
          Si la tienda la aprueba, el valor se reembolsa a tu saldo RehniCoin.
        </Text>
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  body: {
    gap: spacing.sm,
  },
  item: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  input: {
    minHeight: 110,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    color: colors.textPrimary,
    fontSize: fontSize.sm,
    textAlignVertical: "top",
  },
  counter: {
    alignSelf: "flex-end",
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
  hint: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
});
