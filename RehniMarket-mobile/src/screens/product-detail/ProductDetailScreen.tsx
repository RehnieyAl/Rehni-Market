/** Detalle de producto (Hero): galería, precio, vendedor, variantes, reseñas, garantías, relacionados, FAQ y barra de compra fija. */
import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, Share, StyleSheet, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";

import { getProductDetail } from "@/api/productService";
import { useCart } from "@/features/cart/hooks/useCart";
import { useFavorites } from "@/features/favorites/hooks/useFavorites";
import { getApiErrorDetail, getApiErrorMessage } from "@/api/apiError";
import { useRequireUser } from "@/features/auth/hooks/useRequireUser";
import { ReportSheet } from "@/features/reports/components/ReportSheet";
import { ReviewsSection } from "@/features/reviews/components/ReviewsSection";
import { ErrorCode } from "@/types/ErrorCode";
import { Skeleton } from "@/components/Skeleton";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Button } from "@/components/Button";
import { formatPrice } from "@/utils/formatPrice";
import { deriveVariantAxes, firstLiveVariant, resolveVariant } from "@/utils/variantAxes";
import { useApiResource } from "@/hooks/useApiResource";
import { useResponsive } from "@/hooks/useResponsive";
import { useToast } from "@/hooks/useToast";
import { haptics } from "@/utils/haptics";
import { colors, fontSize, fontWeight, lineHeight, spacing } from "@/theme";

import { QuantityStepper } from "@/components/product/QuantityStepper";
import { ProductGallery } from "./components/ProductGallery";
import { ProductInfo } from "./components/ProductInfo";
import { ProductSpecs } from "./components/ProductSpecs";
import { ProductTaxLine } from "./components/ProductTaxLine";
import { SellerCard } from "./components/SellerCard";
import { VariantSelector } from "./components/VariantSelector";
import { StockStatus } from "./components/StockStatus";
import { ProductFaq } from "./components/ProductFaq";
import { HomeProductSection } from "@/screens/home/components/HomeProductSection";
import { getPublicProducts } from "@/api/productsService";
import { InfoList } from "@/components/ui/InfoList";
import type { InfoItem } from "@/components/ui/InfoList";

interface Props {
  productId: string;
}

const JUST_ADDED_RESET_MS = 2500;
const MAX_RELATED = 8;

// Texto factual igual al de la web: no se promete envío gratis ni garantía oficial porque la API no los modela.
function trustItems(isVerified: boolean): InfoItem[] {
  return [
    {
      icon: "car-outline",
      title: "Envío nacional",
      description: "Coordinamos la entrega con transportadoras aliadas a todo el país.",
    },
    {
      icon: "shield-checkmark-outline",
      title: isVerified ? "Vendedor verificado" : "Vendedor registrado",
      description: isVerified
        ? "La empresa completó la verificación de su certificado en RehniMarket."
        : "La empresa está registrada en RehniMarket.",
    },
    {
      icon: "return-down-back-outline",
      title: "Devolución fácil",
      description:
        "Si tu pedido fue entregado, puedes solicitar la devolución de un producto desde Mis pedidos.",
    },
    {
      icon: "lock-closed-outline",
      title: "Compra protegida",
      description:
        "Pagas con RehniCoin dentro de la plataforma; no compartes datos de pago con el vendedor.",
    },
  ];
}

export function ProductDetailScreen({ productId }: Props) {
  const router = useRouter();
  const requireUser = useRequireUser();
  const responsive = useResponsive();
  const insets = useSafeAreaInsets();
  const { showToast } = useToast();
  const { addItem } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();

  const fetchProduct = useCallback(() => getProductDetail(productId), [productId]);

  const {
    data: product,
    loading,
    failed: loadFailed,
    error: loadError,
    reload,
  } = useApiResource(fetchProduct, "detalle de producto");
  const notFound = getApiErrorDetail(loadError)?.code === ErrorCode.PRODUCT_NOT_FOUND;
  const failed = loadFailed && !notFound;

  const relatedCatalogId = product?.catalog_id;
  const fetchRelated = useCallback(async () => {
    if (!relatedCatalogId) return [];
    // Se pide uno de más porque el propio producto puede venir en la lista.
    const { products } = await getPublicProducts({
      catalogId: relatedCatalogId,
      limit: MAX_RELATED + 1,
    });
    return products.filter((item) => item.id !== productId).slice(0, MAX_RELATED);
  }, [relatedCatalogId, productId]);

  const [selected, setSelected] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);

  const [addingToCart, setAddingToCart] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  const axes = useMemo(
    () => (product ? deriveVariantAxes(product.variants) : []),
    [product],
  );
  const requiresVariant = axes.length > 0;
  const allAxesChosen = requiresVariant && axes.every((axis) => selected[axis.name]);

  const activeVariant = useMemo(
    () =>
      product && allAxesChosen ? resolveVariant(product.variants, axes, selected) : null,
    [product, axes, selected, allAxesChosen],
  );
  const invalidCombination = allAxesChosen && activeVariant === null;
  const hasChosenVariant = activeVariant !== null;

  const anyVariantInStock = useMemo(
    () => (product?.variants ?? []).some((variant) => variant.stock > 0),
    [product],
  );

  const canAddToCart = !requiresVariant || activeVariant !== null;

  const firstVariant = useMemo(
    () => (product ? firstLiveVariant(product.variants) : null),
    [product],
  );

  const images = useMemo(() => {
    if (!product) return [];

    if (activeVariant && activeVariant.images.length > 0) return activeVariant.images;

    const chosen = Object.entries(selected).filter(([, value]) => Boolean(value));
    if (chosen.length > 0) {
      const representative = product.variants.find((variant) => {
        if (variant.images.length === 0) return false;
        const optionValues = Object.fromEntries(
          variant.options.map((option) => [option.attribute, option.value]),
        );
        return chosen.every(([name, value]) => optionValues[name] === value);
      });
      if (representative) return representative.images;
    }

    if (firstVariant && firstVariant.images.length > 0) return firstVariant.images;

    return product.images ?? [];
  }, [product, activeVariant, selected, firstVariant]);

  const stock = activeVariant ? activeVariant.stock : (product?.stock ?? 0);
  const displayPrice = activeVariant ? activeVariant.price : (product?.price ?? "0");
  const displayFinalPrice = activeVariant
    ? activeVariant.final_price
    : (product?.final_price ?? "0");
  const discountEnabled = activeVariant
    ? activeVariant.discount_enabled
    : (product?.discount_enabled ?? false);
  const discountPercentage = activeVariant
    ? activeVariant.discount_percentage
    : (product?.discount_percentage ?? null);
  const displayTaxAmount = activeVariant
    ? activeVariant.tax_amount
    : (product?.tax_amount ?? "0");
  const displayPriceWithTax = activeVariant
    ? activeVariant.final_price_with_tax
    : (product?.price_with_tax ?? "0");

  const handleAxisChange = (attributeName: string, value: string) => {
    const axisIndex = axes.findIndex((axis) => axis.name === attributeName);
    const priorNames = axes
      .slice(0, axisIndex < 0 ? 0 : axisIndex)
      .map((axis) => axis.name);

    setSelected((prev) => {
      const next: Record<string, string> = {};
      priorNames.forEach((name) => {
        if (prev[name]) next[name] = prev[name];
      });
      next[attributeName] = value;
      return next;
    });
    setQuantity(1);
    setJustAdded(false);
  };

  const handleAddToCart = useCallback(async () => {
    if (!product || !canAddToCart || stock <= 0 || addingToCart) return;

    const allowed = requireUser({
      type: "ADD_TO_CART",
      productId: product.id,
      variantId: activeVariant?.id ?? null,
      quantity,
    });

    if (!allowed) return;

    try {
      setAddingToCart(true);
      await addItem(product.id, quantity, activeVariant?.id);
      setJustAdded(true);
      haptics.added();
      showToast({
        message:
          quantity === 1 ? "Agregado al carrito" : `${quantity} unidades agregadas al carrito`,
        actionLabel: "Ver carrito",
        onAction: () => router.navigate("/(user)/(tabs)/cart"),
      });
    } catch (error) {
      Alert.alert(
        "No se pudo agregar",
        getApiErrorMessage(error, "No se pudo agregar el producto al carrito."),
      );
    } finally {
      setAddingToCart(false);
    }
  }, [
    product,
    canAddToCart,
    stock,
    addingToCart,
    requireUser,
    activeVariant,
    quantity,
    addItem,
    showToast,
    router,
  ]);

  const handleShare = () => {
    if (!product) return;

    Share.share({
      message: `${product.name} - ${formatPrice(discountEnabled ? displayFinalPrice : displayPrice)}`,
    }).catch(() => {});
  };

  const handleToggleFavorite = () => {
    if (!product || !requireUser()) return;

    haptics.selection();
    toggleFavorite(product.id).catch((error) =>
      Alert.alert("No se pudo actualizar", getApiErrorMessage(error, "Intenta de nuevo.")),
    );
  };

  useEffect(() => {
    if (!justAdded) return;
    const timer = setTimeout(() => setJustAdded(false), JUST_ADDED_RESET_MS);
    return () => clearTimeout(timer);
  }, [justAdded]);

  const twoColumn =
    responsive.atLeast("lg") || (responsive.atLeast("md") && responsive.isLandscape);
  const frameMaxWidth = twoColumn
    ? Math.min(responsive.contentMaxWidth, 1080)
    : Math.min(responsive.contentMaxWidth, 600);
  const frameWidth = Math.min(responsive.width, frameMaxWidth);
  const innerWidth = frameWidth - spacing.lg * 2;
  const galleryWidth = twoColumn
    ? Math.min(440, Math.round(innerWidth * 0.46))
    : Math.min(460, innerWidth);

  const needsChoice = requiresVariant && !allAxesChosen;
  const ctaDisabled = !canAddToCart || stock <= 0 || invalidCombination;
  // El botón dice por qué no se puede agregar, en vez de quedar gris sin explicación.
  const ctaLabel = needsChoice
    ? axes.length === 1
      ? `Elige ${axes[0].name.toLowerCase()}`
      : "Elige las opciones"
    : invalidCombination
      ? "Combinación no disponible"
      : stock <= 0
        ? "Agotado"
        : justAdded
          ? "Agregado"
          : "Agregar al carrito";

  const gallery = (
    <ProductGallery
      key={activeVariant?.id ?? "base"}
      images={images}
      productName={product?.name ?? ""}
      width={galleryWidth}
    />
  );

  const infoBlocks = product && (
    <>
      <ProductInfo
        catalogName={product.catalog_name}
        name={product.name}
        price={displayPrice}
        discountEnabled={discountEnabled}
        discountPercentage={discountPercentage}
        finalPrice={displayFinalPrice}
        averageRating={product.average_rating}
        reviewCount={product.review_count}
      />

      <ProductTaxLine
        appliesTax={product.applies_tax}
        taxRate={product.tax_rate}
        taxAmount={displayTaxAmount}
        priceWithTax={displayPriceWithTax}
      />

      <SellerCard
        companyName={product.company_name}
        companyLogo={product.company_logo}
        isVerified={product.company_is_verified}
        onPress={() =>
          router.push({ pathname: "/(user)/store/[id]", params: { id: product.company_id } })
        }
      />

      {requiresVariant && (
        <VariantSelector
          variants={product.variants}
          selected={selected}
          onChange={handleAxisChange}
        />
      )}

      <StockStatus
        requiresVariant={requiresVariant}
        hasChosenVariant={hasChosenVariant}
        anyVariantInStock={anyVariantInStock}
        stock={stock}
      />

    </>
  );

  const description = product?.descripcion ? (
    <View style={styles.description}>
      <Text style={styles.descriptionTitle}>Descripción</Text>
      <Text style={styles.descriptionText}>{product.descripcion}</Text>
    </View>
  ) : null;

  const specs = product ? <ProductSpecs attributes={product.attributes ?? []} /> : null;

  const reportLink = product ? (
    <Pressable
      style={styles.reportLink}
      onPress={() => requireUser() && setReportOpen(true)}
      accessibilityRole="button"
    >
      <Ionicons name="flag-outline" size={16} color={colors.textMuted} />
      <Text style={styles.reportText}>Denunciar producto</Text>
    </Pressable>
  ) : null;

  const extras = product ? (
    <>
      <InfoList items={trustItems(product.company_is_verified)} />
      <HomeProductSection
        key={product.id}
        title="Productos relacionados"
        layout="rail"
        limit={MAX_RELATED}
        fetcher={fetchRelated}
        onSeeAll={() =>
          router.push({
            pathname: "/(user)/products",
            params: { catalogId: product.catalog_id, catalogName: product.catalog_name },
          })
        }
      />
      <ProductFaq />
    </>
  ) : null;

  const reviews = product ? (
    <ReviewsSection
      productId={product.id}
      averageRating={product.average_rating}
      reviewCount={product.review_count}
      distribution={product.rating_distribution}
    />
  ) : null;

  return (
    <SafeAreaView style={styles.safeArea} edges={["left", "right"]}>
      <Stack.Screen
        options={{
          headerRight: product
            ? () => (
                <View style={styles.headerActions}>
                  <Pressable
                    onPress={handleToggleFavorite}
                    style={styles.headerButton}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isFavorite(product.id) }}
                    accessibilityLabel={
                      isFavorite(product.id) ? "Quitar de favoritos" : "Agregar a favoritos"
                    }
                  >
                    <Ionicons
                      name={isFavorite(product.id) ? "heart" : "heart-outline"}
                      size={24}
                      color={isFavorite(product.id) ? colors.offer : colors.textPrimary}
                    />
                  </Pressable>
                  <Pressable
                    onPress={handleShare}
                    style={styles.headerButton}
                    accessibilityRole="button"
                    accessibilityLabel="Compartir"
                  >
                    <Ionicons name="share-outline" size={24} color={colors.textPrimary} />
                  </Pressable>
                </View>
              )
            : undefined,
        }}
      />

      {loading ? (
        <View style={styles.stateOuter}>
          <View style={[styles.stateContent, { maxWidth: frameMaxWidth }]}>
            <Skeleton height={galleryWidth} radius="md" />
            <Skeleton width="40%" height={14} />
            <Skeleton width="85%" height={26} />
            <Skeleton width="45%" height={26} />
            <Skeleton height={64} radius="md" />
            <Skeleton height={48} radius="md" />
          </View>
        </View>
      ) : notFound ? (
        <View style={styles.centerContent}>
          <EmptyState
            icon="cube-outline"
            title="No encontramos este producto"
            message="Puede que la tienda lo haya retirado."
            action={<Button label="Volver" variant="outline" onPress={() => router.back()} />}
          />
        </View>
      ) : failed ? (
        <View style={styles.centerContent}>
          <ErrorState message="No se pudo cargar el producto." onRetry={reload} />
        </View>
      ) : product ? (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
        >
          <View style={[styles.frame, { maxWidth: frameMaxWidth }]}>
            {twoColumn ? (
              <>
                <View style={styles.row}>
                  <View style={{ width: galleryWidth }}>{gallery}</View>
                  <View style={styles.infoColumn}>{infoBlocks}</View>
                </View>
                {description}
                {specs}
                {reviews}
                {extras}
                {reportLink}
              </>
            ) : (
              <>
                <View style={styles.galleryCenter}>{gallery}</View>
                {infoBlocks}
                {description}
                {specs}
                {reviews}
                {extras}
                {reportLink}
              </>
            )}
          </View>
        </ScrollView>
      ) : null}

      {product && (
        <View style={[styles.buyBar, { paddingBottom: Math.max(insets.bottom, spacing.lg) }]}>
          <QuantityStepper
            value={quantity}
            max={stock}
            onChange={setQuantity}
            disabled={ctaDisabled}
          />
          <Button
            label={ctaLabel}
            onPress={handleAddToCart}
            loading={addingToCart}
            disabled={ctaDisabled}
            icon={
              justAdded ? (
                <Ionicons name="checkmark" size={20} color={colors.textOnPrimary} />
              ) : undefined
            }
            style={styles.cta}
          />
        </View>
      )}

      {product && (
        <ReportSheet
          visible={reportOpen}
          onClose={() => setReportOpen(false)}
          targetType="product"
          targetId={product.id}
          targetName={product.name}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContent: {
    alignItems: "center",
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxl,
  },
  frame: {
    width: "100%",
    paddingHorizontal: spacing.lg,
    gap: spacing.lg,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.xl,
  },
  infoColumn: {
    flex: 1,
    maxWidth: 560,
    gap: spacing.lg,
  },
  galleryCenter: {
    alignSelf: "center",
  },
  stateOuter: {
    alignItems: "center",
  },
  stateContent: {
    width: "100%",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: spacing.lg,
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  description: {
    gap: spacing.xs,
  },
  reportLink: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: spacing.xs,
    minHeight: 44,
  },
  reportText: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
  descriptionTitle: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  descriptionText: {
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    color: colors.textSecondary,
  },
  buyBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
  cta: {
    flex: 1,
  },
});
