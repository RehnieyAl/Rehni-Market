/** Selector de cantidad con límites (stock disponible), botones de 44 pt y cifra tabular. */
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { colors, fontSize, fontWeight, radii, tabularNums } from "@/theme";

interface Props {
  value: number;
  max: number;
  onChange: (value: number) => void;
  min?: number;
  disabled?: boolean;
}

export function QuantityStepper({ value, max, onChange, min = 1, disabled = false }: Props) {
  const effectiveMax = max > 0 ? max : min;
  const canDecrease = !disabled && value > min;
  const canIncrease = !disabled && value < effectiveMax;

  return (
    <View
      style={[styles.stepper, disabled && styles.stepperDisabled]}
      accessibilityRole="adjustable"
      accessibilityLabel="Cantidad"
      accessibilityValue={{ min, max: effectiveMax, now: value }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(event) => {
        if (event.nativeEvent.actionName === "increment" && canIncrease) onChange(value + 1);
        if (event.nativeEvent.actionName === "decrement" && canDecrease) onChange(value - 1);
      }}
    >
      <Pressable
        onPress={() => onChange(Math.max(min, value - 1))}
        disabled={!canDecrease}
        style={[styles.button, !canDecrease && styles.buttonDisabled]}
        accessibilityLabel="Disminuir cantidad"
      >
        <Ionicons name="remove" size={20} color={colors.textPrimary} />
      </Pressable>

      <Text style={styles.value}>{value}</Text>

      <Pressable
        onPress={() => onChange(Math.min(effectiveMax, value + 1))}
        disabled={!canIncrease}
        style={[styles.button, !canIncrease && styles.buttonDisabled]}
        accessibilityLabel="Aumentar cantidad"
      >
        <Ionicons name="add" size={20} color={colors.textPrimary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  stepperDisabled: {
    opacity: 0.5,
  },
  button: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonDisabled: {
    opacity: 0.3,
  },
  value: {
    ...tabularNums,
    minWidth: 28,
    textAlign: "center",
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
  },
});
