/** Campo de formulario con etiqueta, ícono, error y mostrar/ocultar contraseña. */
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import type { TextInputProps } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { colors, fontSize, fontWeight, radii, spacing } from "@/theme";

interface Props extends Omit<TextInputProps, "style"> {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  toggleable?: boolean;
  error?: string;
}

export function TextField({
  label,
  icon,
  toggleable,
  error,
  secureTextEntry,
  onFocus,
  onBlur,
  ...inputProps
}: Props) {
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);
  const isSecure = toggleable ? !visible : secureTextEntry;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>

      <View
        style={[
          styles.inputWrapper,
          focused && styles.inputWrapperFocused,
          error && styles.inputWrapperError,
        ]}
      >
        <Ionicons name={icon} size={20} color={colors.textMuted} style={styles.leadingIcon} />

        <TextInput
          accessibilityLabel={label}
          {...inputProps}
          secureTextEntry={isSecure}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          selectionColor={colors.link}
          keyboardAppearance="dark"
          placeholderTextColor={colors.textMuted}
          style={styles.input}
        />

        {toggleable && (
          <Pressable
            onPress={() => setVisible((prev) => !prev)}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          >
            <Ionicons
              name={visible ? "eye-off-outline" : "eye-outline"}
              size={20}
              color={colors.textMuted}
            />
          </Pressable>
        )}
      </View>

      {error && (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  label: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.textSecondary,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    height: 52,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  // El vinotinto apenas contrasta con la superficie oscura: el foco usa el tono claro de marca.
  inputWrapperFocused: {
    borderColor: colors.link,
  },
  inputWrapperError: {
    borderColor: colors.danger,
  },
  leadingIcon: {
    marginRight: 2,
  },
  input: {
    flex: 1,
    fontSize: fontSize.base,
    color: colors.textPrimary,
    padding: 0,
  },
  error: {
    fontSize: fontSize.xs,
    color: colors.danger,
  },
});
