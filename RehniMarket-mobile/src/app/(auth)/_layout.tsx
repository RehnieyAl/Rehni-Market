/** Grupo de autenticación: vuelve al inicio si se abre con sesión y descarta la acción pendiente si se abandona sin entrar. */
import { useEffect, useRef, useState } from "react";
import { Redirect, Stack } from "expo-router";

import { consumePendingAction } from "@/api/session";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { stackScreenOptions } from "@/theme";

export default function AuthLayout() {
  const { isUser, isLoading } = useAuth();

  // Se evalúa solo al abrir el grupo: tras un login exitoso, el login cierra el grupo y
  // vuelve al origen; un Redirect aquí competiría con esa navegación.
  const [openedWithSession] = useState(isUser);

  const isUserRef = useRef(isUser);
  useEffect(() => {
    isUserRef.current = isUser;
  }, [isUser]);

  // Si el invitado sale del login sin entrar, un "Agregar" pendiente no debe dispararse
  // horas después en otro inicio de sesión.
  useEffect(
    () => () => {
      if (!isUserRef.current) consumePendingAction();
    },
    [],
  );

  if (isLoading) return null;

  if (openedWithSession) {
    return <Redirect href="/(user)" />;
  }

  return <Stack screenOptions={stackScreenOptions} />;
}
