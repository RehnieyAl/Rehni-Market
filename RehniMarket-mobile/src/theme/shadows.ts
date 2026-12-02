/** Única sombra de la app, para lo que flota sobre el contenido (sheets y avisos); el contenido no lleva sombra. */
import { Platform } from "react-native";
import type { ViewStyle } from "react-native";

export const shadows: Record<"pop", ViewStyle> = {
  pop: Platform.select<ViewStyle>({
    ios: {
      shadowColor: "#000000",
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.55,
      shadowRadius: 20,
    },
    android: { elevation: 8 },
    default: {},
  })!,
};
