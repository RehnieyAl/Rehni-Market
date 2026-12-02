/** Fila "Vendido por" bajo el precio: logo en círculo, tienda, verificación y acceso a su perfil. */
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";

import { colors, fontSize, fontWeight, radii, spacing } from "@/theme";

interface Props {
  companyName: string;
  companyLogo: string | null;
  isVerified: boolean;
  onPress: () => void;
}

export function SellerCard({ companyName, companyLogo, isVerified, onPress }: Props) {
  return (
    <Pressable
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Vendido por ${companyName}${isVerified ? ", tienda verificada" : ""}. Ver la tienda`}
    >
      <View style={styles.logoWrapper}>
        {companyLogo ? (
          <Image source={{ uri: companyLogo }} style={styles.logo} contentFit="cover" />
        ) : (
          <Ionicons name="storefront-outline" size={20} color={colors.textMuted} />
        )}
      </View>

      <View style={styles.info}>
        <Text style={styles.label}>Vendido por</Text>
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={1}>
            {companyName}
          </Text>
          {isVerified && <Ionicons name="checkmark-circle" size={16} color={colors.link} />}
        </View>
        {isVerified && <Text style={styles.verified}>Tienda verificada</Text>}
      </View>

      <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.7,
  },
  container: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  logoWrapper: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  logo: {
    width: "100%",
    height: "100%",
  },
  info: {
    flex: 1,
    minWidth: 0,
  },
  label: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  name: {
    flexShrink: 1,
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
  },
  verified: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
  },
});
