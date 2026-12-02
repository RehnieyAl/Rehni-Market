/** Carrusel de anuncios de Inicio: a sangre, deslizable, con autoplay que se pausa al tocar y se apaga con "reducir movimiento". */
import { useEffect, useRef, useState } from "react";
import { FlatList, Linking, Pressable, StyleSheet, View } from "react-native";
import type { NativeScrollEvent, NativeSyntheticEvent } from "react-native";
import { Image } from "expo-image";
import { useReducedMotion } from "react-native-reanimated";
import { useRouter } from "expo-router";

import { getActiveAdvertisements } from "@/api/homeService";
import type { PublicAdvertisement } from "@/api/homeService";
import { Skeleton } from "@/components/Skeleton";
import { useApiResource } from "@/hooks/useApiResource";
import { useResponsive } from "@/hooks/useResponsive";
import { colors, radii, spacing } from "@/theme";
import { resolveWebLink } from "@/utils/webLink";

const AUTOPLAY_INTERVAL_MS = 4000;
const BANNER_ASPECT_RATIO = 16 / 7;
const BANNER_MAX_HEIGHT = 260;
// Tras un deslizamiento manual el autoplay espera antes de retomar (WCAG 2.2.2).
const RESUME_AFTER_DRAG_MS = 8000;

export function BannerCarousel() {
  const router = useRouter();
  const { width, contentMaxWidth } = useResponsive();
  const reduceMotion = useReducedMotion();

  const slideWidth = Math.min(width, contentMaxWidth);
  const slideHeight = Math.min(slideWidth / BANNER_ASPECT_RATIO, BANNER_MAX_HEIGHT);

  const { data, loading } = useApiResource(getActiveAdvertisements, "anuncios");
  const advertisements = data ?? [];
  const [index, setIndex] = useState(0);
  const [pausedUntil, setPausedUntil] = useState(0);

  const listRef = useRef<FlatList<PublicAdvertisement>>(null);

  const hasMultiple = advertisements.length > 1;

  useEffect(() => {
    if (!hasMultiple || reduceMotion) return;

    const delay = Math.max(AUTOPLAY_INTERVAL_MS, pausedUntil - Date.now());
    const timer = setTimeout(() => {
      const next = (index + 1) % advertisements.length;
      listRef.current?.scrollToIndex({ index: next, animated: true });
      setIndex(next);
    }, delay);

    return () => clearTimeout(timer);
  }, [hasMultiple, reduceMotion, index, pausedUntil, advertisements.length]);

  const handleScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    setIndex(Math.round(event.nativeEvent.contentOffset.x / slideWidth));
  };

  const handlePress = (advertisement: PublicAdvertisement) => {
    const target = resolveWebLink(advertisement.button_link);
    if (!target) return;

    if (target.kind === "external") {
      Linking.openURL(target.url).catch(() => {});
      return;
    }

    router.push({ pathname: target.pathname, params: target.params });
  };


  if (loading) {
    return <Skeleton width={slideWidth} height={slideHeight} radius="sm" />;
  }

  // Los banners son publicidad de las tiendas: si fallan, Inicio sigue con los productos.
  if (advertisements.length === 0) {
    return null;
  }

  return (
    <View style={styles.bleed}>
      <FlatList
        ref={listRef}
        data={advertisements}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScrollEnd}
        onScrollBeginDrag={() => setPausedUntil(Date.now() + RESUME_AFTER_DRAG_MS)}
        getItemLayout={(_, i) => ({ length: slideWidth, offset: slideWidth * i, index: i })}
        renderItem={({ item }) => (
          <Pressable
            style={[styles.slide, { width: slideWidth, height: slideHeight }]}
            onPress={() => handlePress(item)}
            disabled={!resolveWebLink(item.button_link)}
            accessibilityRole="link"
            accessibilityLabel="Anuncio de una tienda"
          >
            <Image
              source={{ uri: item.mobile_image_url ?? item.image_url }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
            />
          </Pressable>
        )}
      />

      {hasMultiple && (
        <View style={styles.dots} pointerEvents="none">
          {advertisements.map((advertisement, dotIndex) => (
            <View
              key={advertisement.id}
              style={[styles.dot, dotIndex === index && styles.dotActive]}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bleed: {
    marginHorizontal: -spacing.lg,
  },
  slide: {
    overflow: "hidden",
    backgroundColor: colors.surface,
  },
  dots: {
    position: "absolute",
    bottom: spacing.sm,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: radii.full,
    backgroundColor: colors.bannerDot,
  },
  dotActive: {
    width: 18,
    backgroundColor: colors.textOnPrimary,
  },
});
