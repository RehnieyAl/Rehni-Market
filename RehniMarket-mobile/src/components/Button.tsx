/** Botón de la app con jerarquía de acciones: primario (vinotinto, uno por pantalla), secundario (contorno) y texto. */
import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { colors, fontSize, fontWeight, radii, spacing, tabularNums } from "@/theme";

interface Props {
  label: string;
  onPress: () => void;
  variant?: "primary" | "outline" | "text" | "danger";
  loading?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
}

const LABEL_COLOR = {
  primary: colors.textOnPrimary,
  outline: colors.textPrimary,
  text: colors.link,
  danger: colors.danger,
} as const;

export function Button({
  label,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
  icon,
  accessibilityHint,
  style,
}: Props) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      android_ripple={variant === "primary" ? { color: colors.primaryDark } : undefined}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={LABEL_COLOR[variant]} />
      ) : (
        <>
          {icon}
          <Text style={[styles.label, { color: LABEL_COLOR[variant] }]} numberOfLines={1}>
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: radii.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  primary: {
    backgroundColor: colors.primary,
  },
  outline: {
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  text: {
    minHeight: 44,
    paddingHorizontal: spacing.sm,
  },
  danger: {
    minHeight: 44,
    paddingHorizontal: spacing.sm,
  },
  disabled: {
    opacity: 0.45,
  },
  pressed: {
    opacity: 0.85,
  },
  label: {
    ...tabularNums,
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold,
  },
});
