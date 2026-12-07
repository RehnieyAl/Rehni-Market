/** Guardia de rutas privadas: exige sesión y el área del rol; sin sesión lleva al login (o, tras un
 * cierre de sesión del usuario, a la última página pública). Un rol sin permiso vuelve al inicio de
 * su rol con el aviso «acceso denegado» (RF-06, escenario 6). */
import { useContext, useEffect, useRef, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";

import { useAuth } from "@/features/public/auth/context/useAuth";
import { setPostLoginRedirect } from "@/api/session";
import {
  resolveRoleHome,
  roleCanAccessArea,
  type AreaKey,
} from "@/features/public/auth/roleAccess";
import { lastPublicPath } from "@/features/public/auth/authNavigation";
import { Spinner } from "@/shared/components/ui";
import { AlertContext } from "@/shared/components/alert/AlertContext";

const ACCESS_DENIED_MESSAGE =
  "Acceso denegado: tu cuenta no tiene permiso para entrar a esa sección.";

interface Props {
  children: ReactNode;
  area?: AreaKey;
}

export default function RequireAuth({ children, area }: Props) {
  const { status, role, signedOutByUser } = useAuth();
  const location = useLocation();
  const alert = useContext(AlertContext);
  const deniedNotified = useRef(false);

  const accessDenied =
    status === "authenticated" && !!role && !!area && !roleCanAccessArea(role, area);

  // Se avisa una sola vez por intento: la ref evita el doble aviso del doble montaje de StrictMode.
  useEffect(() => {
    if (!accessDenied || deniedNotified.current) return;
    deniedNotified.current = true;
    alert?.showAlert("error", ACCESS_DENIED_MESSAGE);
  }, [accessDenied, alert]);

  if (status === "loading") {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Spinner size={28} className="text-secondary" />
      </div>
    );
  }

  if (status === "unauthenticated" || !role) {
    // Quien cerró sesión a propósito no quiere volver a entrar: vuelve a la última página pública.
    if (signedOutByUser) return <Navigate to={lastPublicPath()} replace />;

    setPostLoginRedirect(location.pathname + location.search);

    return <Navigate to="/login" replace />;
  }

  if (accessDenied) {
    return <Navigate to={resolveRoleHome(role)} replace />;
  }

  return <>{children}</>;
}
