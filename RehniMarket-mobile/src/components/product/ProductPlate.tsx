/** La placa de la vitrina: foto de producto completa (contain) sobre la superficie clara; firma visual de la app. */
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";

import { colors, radii, spacing } from "@/theme";

interface Props {
  uri: string | null | undefined;
  // Ancho / alto de la placa: 1 en tarjetas y miniaturas; el detalle usa su propia medida.
  aspectRatio?: number;
  size?: "thumb" | "card" | "hero";
  recyclingKey?: string;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

const PADDING = { thumb: spacing.xs, card: spacing.md, hero: spacing.xl } as const;
const RADIUS = { thumb: radii.sm, card: radii.md, hero: radii.md } as const;
const ICON = { thumb: 18, card: 28, hero: 40 } as const;

export function ProductPlate({
  uri,
  aspectRatio = 1,
  size = "card",
  recyclingKey,
  accessibilityLabel,
  style,
  children,
}: Props) {
  return (
    <View
      style={[
        styles.plate,
        { aspectRatio, padding: PADDING[size], borderRadius: RADIUS[size] },
        style,
      ]}
    >
      {uri ? (
        <Image
          source={{ uri }}
          style={styles.image}
          // Nunca "cover": recortaría el producto que la tienda fotografió completo.
          contentFit="contain"
          recyclingKey={recyclingKey}
          transition={150}
          accessibilityLabel={accessibilityLabel}
        />
      ) : (
        <Ionicons name="image-outline" size={ICON[size]} color={colors.plateIcon} />
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  plate: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.plate,
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
  },
});
