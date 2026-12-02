/** Tarjeta de producto favorito: misma gramática que la tarjeta de listado (placa + texto) con el corazón para quitarlo. */
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import { PriceBlock } from "@/components/product/PriceBlock";
import { ProductPlate } from "@/components/product/ProductPlate";
import { colors, fontSize, lineHeight, spacing } from "@/theme";
import type { FavoriteProduct } from "@/types/favorite";

interface Props {
  product: FavoriteProduct;
  busy: boolean;
  onRemove: () => void;
}

export function FavoriteCard({ product, busy, onRemove }: Props) {
  const router = useRouter();

  return (
    <Pressable
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}
      onPress={() => router.push({ pathname: "/(user)/product/[id]", params: { id: product.id } })}
      accessibilityRole="button"
      accessibilityLabel={product.name}
    >
      <ProductPlate uri={product.image} recyclingKey={product.id}>
        <Pressable
          style={styles.removeButton}
          onPress={onRemove}
          disabled={busy}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={`Quitar ${product.name} de favoritos`}
        >
          <Ionicons name="heart" size={20} color={colors.offer} />
        </Pressable>
      </ProductPlate>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        <PriceBlock
          price={product.price}
          finalPrice={product.finalPrice}
          discountEnabled={product.discountEnabled}
          discountPercentage={null}
        />
        <Text style={styles.meta} numberOfLines={1}>
          {product.isActive ? product.companyName : "Ya no está disponible"}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: spacing.sm,
  },
  pressed: {
    opacity: 0.85,
  },
  removeButton: {
    position: "absolute",
    right: spacing.xs,
    top: spacing.xs,
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    gap: 2,
  },
  name: {
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    color: colors.textPrimary,
    minHeight: lineHeight.sm * 2,
  },
  meta: {
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    color: colors.textMuted,
  },
});
