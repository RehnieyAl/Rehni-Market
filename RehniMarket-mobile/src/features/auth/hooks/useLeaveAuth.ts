/** Cierra el grupo (auth) completo y devuelve al comprador a la pantalla desde la que abrió el login. */
import { useCallback } from "react";
import { useNavigation, useRouter } from "expo-router";

export function useLeaveAuth() {
  const router = useRouter();
  const navigation = useNavigation();

  return useCallback(() => {
    // El padre es el Stack raíz: un goBack ahí saca todo el grupo (login, registro,
    // verificación) de una vez. Sin origen (enlace directo al login) se va a Inicio.
    const root = navigation.getParent();
    if (root?.canGoBack()) {
      root.goBack();
      return;
    }
    router.replace("/(user)");
  }, [navigation, router]);
}
