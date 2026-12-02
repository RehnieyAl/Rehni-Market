/** Fila de lista agrupada (Perfil): ícono sin fondo, etiqueta, valor opcional y chevron solo si abre otra pantalla. */
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { colors, fontSize, fontWeight, spacing, tabularNums } from "@/theme";

interface Props {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string;
  onPress: () => void;
  tone?: "default" | "danger";
  last?: boolean;
}

export function MenuRow({ icon, label, value, onPress, tone = "default", last = false }: Props) {
  const danger = tone === "danger";

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
      accessibilityRole="button"
      accessibilityLabel={value ? `${label}, ${value}` : label}
    >
      <Ionicons name={icon} size={22} color={danger ? colors.danger : colors.textSecondary} />

      <View style={[styles.body, !last && styles.bodyBorder]}>
        <Text style={[styles.label, danger && styles.labelDanger]} numberOfLines={1}>
          {label}
        </Text>

        {value != null && <Text style={styles.value}>{value}</Text>}

        {!danger && <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingLeft: spacing.lg,
  },
  rowPressed: {
    backgroundColor: colors.surfaceElevated,
  },
  body: {
    flex: 1,
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingRight: spacing.lg,
  },
  bodyBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  label: {
    flex: 1,
    fontSize: fontSize.base,
    color: colors.textPrimary,
  },
  labelDanger: {
    color: colors.danger,
    fontWeight: fontWeight.medium,
  },
  value: {
    ...tabularNums,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
});
