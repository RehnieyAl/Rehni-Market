/** Vocabulario háptico de la app (MOBILE-DESIGN.md): selección, agregar al carrito y compra confirmada. */
import * as Haptics from "expo-haptics";

// iOS ignora los hápticos en modo de bajo consumo: nunca deben ser la única señal.
const ignore = () => {};

export const haptics = {
  selection: () => Haptics.selectionAsync().catch(ignore),
  added: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(ignore),
  success: () =>
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(ignore),
};
