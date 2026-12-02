/** Escala tipográfica de cinco tamaños (12/14/16/20/28) y estilo de cifras tabulares para montos. */
import type { TextStyle } from "react-native";

export const fontSize = {
  xs: 12,
  sm: 14,
  base: 16,
  xl: 20,
  display: 28,
} as const;

export const lineHeight = {
  xs: 16,
  sm: 20,
  base: 22,
  xl: 26,
  display: 34,
} as const;

export const fontWeight = {
  regular: "400",
  medium: "500",
  semibold: "600",
  bold: "700",
} as const;

// Con cifras proporcionales los precios cambian de ancho al cambiar variante o cantidad.
export const tabularNums: TextStyle = { fontVariant: ["tabular-nums"] };
