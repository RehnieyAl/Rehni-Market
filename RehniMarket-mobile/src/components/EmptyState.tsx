/** Estado vacío: qué va aquí, en una frase, y la acción que lleva a llenarlo. */
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { colors, fontSize, fontWeight, lineHeight, spacing } from "@/theme";

interface Props {
  icon?: keyof typeof Ionicons.glyphMap;
  title?: string;
  message: string;
  action?: ReactNode;
}

export function EmptyState({ icon = "cube-outline", title, message, action }: Props) {
  return (
    <View style={styles.container}>
      <Ionicons name={icon} size={32} color={colors.textMuted} />
      {title && <Text style={styles.title}>{title}</Text>}
      <Text style={styles.text}>{message}</Text>
      {action && <View style={styles.action}>{action}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.xl,
  },
  title: {
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
    textAlign: "center",
  },
  text: {
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    color: colors.textSecondary,
    textAlign: "center",
    maxWidth: 320,
  },
  action: {
    marginTop: spacing.md,
    alignSelf: "stretch",
    alignItems: "center",
  },
});
