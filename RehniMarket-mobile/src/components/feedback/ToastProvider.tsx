/** Aviso flotante que no bloquea: aparece sobre la barra inferior, se oculta solo a los 4 s y no desplaza el contenido. */
import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown, FadeOutDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors, fontSize, fontWeight, radii, shadows, spacing } from "@/theme";

import { ToastContext } from "./ToastContext";
import type { ToastOptions } from "./ToastContext";

const VISIBLE_MS = 4000;
// Libra tanto la barra de pestañas (56) como la barra de compra del detalle (~76).
const BOTTOM_CLEARANCE = 88;

interface Props {
  children: ReactNode;
}

export function ToastProvider({ children }: Props) {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<(ToastOptions & { id: number }) | null>(null);

  const showToast = useCallback((options: ToastOptions) => {
    setToast({ ...options, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  const value = useMemo(() => ({ showToast }), [showToast]);

  const handleAction = () => {
    toast?.onAction?.();
    setToast(null);
  };

  return (
    <ToastContext.Provider value={value}>
      {children}

      <View
        pointerEvents="box-none"
        style={[styles.layer, { bottom: insets.bottom + BOTTOM_CLEARANCE }]}
      >
        {toast && (
          <Animated.View
            key={toast.id}
            entering={FadeInDown.duration(200)}
            exiting={FadeOutDown.duration(150)}
            style={styles.toast}
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
          >
            <Text style={styles.message} numberOfLines={2}>
              {toast.message}
            </Text>

            {toast.actionLabel && toast.onAction && (
              <Pressable onPress={handleAction} hitSlop={12} accessibilityRole="button">
                <Text style={styles.action}>{toast.actionLabel}</Text>
              </Pressable>
            )}
          </Animated.View>
        )}
      </View>
    </ToastContext.Provider>
  );
}

const styles = StyleSheet.create({
  layer: {
    position: "absolute",
    left: spacing.lg,
    right: spacing.lg,
    alignItems: "center",
  },
  toast: {
    width: "100%",
    maxWidth: 480,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    ...shadows.pop,
  },
  message: {
    flex: 1,
    fontSize: fontSize.sm,
    color: colors.textPrimary,
  },
  action: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    color: colors.link,
  },
});
