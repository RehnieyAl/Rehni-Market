/** Tarjeta de producto de los listados: placa, un solo badge (descuento o Nuevo), favorito, precio, tienda y agregar rápido. */
import { memo, useEffect, useState } from "react";
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import { getApiErrorDetail, getApiErrorMessage } from "@/api/apiError";
import { useCart } from "@/features/cart/hooks/useCart";
import { useFavorites } from "@/features/favorites/hooks/useFavorites";
import { useRequireUser } from "@/features/auth/hooks/useRequireUser";
import { useToast } from "@/hooks/useToast";
import { ErrorCode } from "@/types/ErrorCode";
import { haptics } from "@/utils/haptics";
import { PriceBlock } from "@/components/product/PriceBlock";
import { ProductPlate } from "@/components/product/ProductPlate";
import { colors, fontSize, fontWeight, lineHeight, radii, spacing } from "@/theme";
import type { PublicProductCard } from "@/types/product";

export type ProductCardKind = "default" | "new";

interface Props {
  product: PublicProductCard;
  kind?: ProductCardKind;
}

const JUST_ADDED_RESET_MS = 2000;

// memo: al cargar otra página, las tarjetas ya visibles no se vuelven a renderizar.
export const ProductCard = memo(function ProductCard({ product, kind = "default" }: Props) {
  const router = useRouter();
  const requireUser = useRequireUser();
  const { addItem } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { showToast } = useToast();

  const [adding, setAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const favorite = isFavorite(product.id);
  const hasDiscount = product.discount_enabled && product.discount_percentage !== null;
  const hasRating = product.review_count > 0 && product.average_rating !== null;
  const outOfStock = product.stock <= 0;

  useEffect(() => {
    if (!justAdded) return;
    const timer = setTimeout(() => setJustAdded(false), JUST_ADDED_RESET_MS);
    return () => clearTimeout(timer);
  }, [justAdded]);

  const openDetail = () =>
    router.push({ pathname: "/(user)/product/[id]", params: { id: product.id } });

  const handleToggleFavorite = () => {
    if (!requireUser()) return;
    haptics.selection();
    toggleFavorite(product.id).catch((error) =>
      Alert.alert("No se pudo actualizar", getApiErrorMessage(error, "Intenta de nuevo.")),
    );
  };

  const handleAdd = async () => {
    if (adding) return;
    const allowed = requireUser({
      type: "ADD_TO_CART",
      productId: product.id,
      variantId: null,
      quantity: 1,
    });
    if (!allowed) return;

    try {
      setAdding(true);
      await addItem(product.id, 1);
      setJustAdded(true);
      haptics.added();
      showToast({
        message: `${product.name} se agregó al carrito`,
        actionLabel: "Ver carrito",
        onAction: () => router.navigate("/(user)/(tabs)/cart"),
      });
    } catch (error) {
      // El producto padre no se vende: si tiene variantes, el backend exige elegir una.
      if (getApiErrorDetail(error)?.code === ErrorCode.VALIDATION_ERROR) {
        openDetail();
        return;
      }
      Alert.alert(
        "No se pudo agregar",
        getApiErrorMessage(error, "No se pudo agregar el producto al carrito."),
      );
    } finally {
      setAdding(false);
    }
  };

  const badge =
    kind === "new" ? (
      <View style={[styles.badge, styles.badgeNew]}>
        <Text style={styles.badgeText}>Nuevo</Text>
      </View>
    ) : hasDiscount ? (
      <View style={[styles.badge, styles.badgeOffer]}>
        <Text style={styles.badgeText}>-{product.discount_percentage}%</Text>
      </View>
    ) : null;

  return (
    <Pressable
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}
      onPress={openDetail}
      accessibilityRole="button"
      accessibilityLabel={product.name}
    >
      <ProductPlate
        uri={product.image}
        recyclingKey={product.id}
        accessibilityLabel={product.name}
      >
        {badge}

        <Pressable
          style={styles.favoriteButton}
          onPress={handleToggleFavorite}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={favorite ? "Quitar de favoritos" : "Agregar a favoritos"}
          accessibilityState={{ selected: favorite }}
        >
          <Ionicons
            name={favorite ? "heart" : "heart-outline"}
            size={20}
            color={favorite ? colors.offer : colors.plateIcon}
          />
        </Pressable>
      </ProductPlate>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>

        <View style={styles.priceRow}>
          <View style={styles.priceColumn}>
            <PriceBlock
              price={product.price}
              finalPrice={product.final_price}
              discountEnabled={hasDiscount}
              discountPercentage={product.discount_percentage}
              showPercentage={false}
            />
          </View>

          {outOfStock ? null : (
            <Pressable
              style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
              onPress={handleAdd}
              disabled={adding}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel={`Agregar ${product.name} al carrito`}
            >
              {adding ? (
                <ActivityIndicator size="small" color={colors.textPrimary} />
              ) : (
                <Ionicons
                  name={justAdded ? "checkmark" : "add"}
                  size={20}
                  color={colors.textPrimary}
                />
              )}
            </Pressable>
          )}
        </View>

        <View style={styles.metaRow}>
          {outOfStock ? (
            <Text style={[styles.meta, styles.outOfStock]}>Agotado ·</Text>
          ) : hasRating ? (
            <>
              <Ionicons name="star" size={12} color={colors.warning} />
              <Text style={styles.meta}>{product.average_rating?.toFixed(1)} ·</Text>
            </>
          ) : null}
          <Text style={[styles.meta, styles.metaStore]} numberOfLines={1}>
            {product.company_name}
          </Text>
        </View>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: spacing.sm,
  },
  pressed: {
    opacity: 0.85,
  },
  badge: {
    position: "absolute",
    left: spacing.sm,
    top: spacing.sm,
    borderRadius: radii.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  badgeOffer: {
    backgroundColor: colors.offer,
  },
  badgeNew: {
    backgroundColor: colors.background,
  },
  badgeText: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.bold,
    color: colors.textOnPrimary,
  },
  favoriteButton: {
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
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  priceColumn: {
    flex: 1,
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    alignItems: "center",
    justifyContent: "center",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaStore: {
    flexShrink: 1,
  },
  meta: {
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    color: colors.textMuted,
  },
  outOfStock: {
    color: colors.offer,
    fontWeight: fontWeight.semibold,
  },
});
