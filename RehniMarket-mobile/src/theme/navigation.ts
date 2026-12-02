/** Opciones de los Stack de expo-router: fondo oscuro del tema y header nativo para pantallas empujadas. */
import { colors } from "./colors";
import { fontSize, fontWeight } from "./typography";

// Sin fondo explícito, las transiciones dejan ver un destello blanco entre pantallas oscuras.
export const stackScreenOptions = {
  headerShown: false,
  contentStyle: { backgroundColor: colors.background },
} as const;

export const pushedScreenOptions = {
  headerShown: true,
  headerStyle: { backgroundColor: colors.background },
  headerTintColor: colors.textPrimary,
  headerShadowVisible: false,
  headerBackButtonDisplayMode: "minimal",
  headerTitleStyle: { fontSize: fontSize.base, fontWeight: fontWeight.semibold },
  contentStyle: { backgroundColor: colors.background },
} as const;
