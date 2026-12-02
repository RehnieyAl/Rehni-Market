/** Sesión del comprador: login solo para rol `user`, restauración al abrir la app y cierre de sesión. */
import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { AppState } from "react-native";
import * as SplashScreen from "expo-splash-screen";

import * as authService from "@/api/authService";
import { isNetworkError, logApiError } from "@/api/apiError";
import {
  clearSession,
  getAccessToken,
  onSessionCleared,
  setPendingSessionMessage,
} from "@/api/session";
import { ROLE_REJECTED_MESSAGE, isBuyerRole } from "@/api/sessionPolicy";

import { loginAsBuyer } from "../loginAsBuyer";
import { AuthContext } from "./AuthContext";
import type { AuthUser, LoginRequest, RegisterUserRequest } from "@/types/auth";

SplashScreen.preventAutoHideAsync().catch(() => {});

interface Props {
  children: ReactNode;
}

type RestoreResult = { user: AuthUser | null; restoreFailed: boolean };

async function restoreSession(): Promise<RestoreResult> {
  const token = await getAccessToken();
  if (!token) return { user: null, restoreFailed: false };

  try {
    const profile = await authService.getProfile();

    if (!isBuyerRole(profile.role)) {
      setPendingSessionMessage(ROLE_REJECTED_MESSAGE);
      await clearSession("role");
      return { user: null, restoreFailed: false };
    }

    return { user: profile, restoreFailed: false };
  } catch (error) {
    logApiError("restaurar sesión", error);
    // Con un 401/403 definitivo el cliente HTTP ya borró los tokens; sin red se conservan.
    const tokensKept = (await getAccessToken()) !== null;
    return { user: null, restoreFailed: tokensKept && isNetworkError(error) };
  }
}

export function AuthProvider({ children }: Props) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [restoreFailed, setRestoreFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    void restoreSession()
      .then((result) => {
        if (cancelled) return;
        setUser(result.user);
        setRestoreFailed(result.restoreFailed);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
        SplashScreen.hideAsync().catch(() => {});
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(
    () =>
      onSessionCleared(() => {
        setUser(null);
        setRestoreFailed(false);
      }),
    [],
  );

  const retryRestore = useCallback(async () => {
    const result = await restoreSession();
    setUser(result.user);
    setRestoreFailed(result.restoreFailed);
  }, []);

  // Si la app abrió sin conexión, se vuelve a verificar la sesión al regresar a primer plano.
  useEffect(() => {
    if (!restoreFailed) return;

    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") retryRestore();
    });

    return () => subscription.remove();
  }, [restoreFailed, retryRestore]);

  const refreshSession = useCallback(async () => {
    try {
      setUser(await authService.getProfile());
    } catch (error) {
      // Un fallo temporal no debe sacar al usuario: se conserva el perfil que ya había.
      logApiError("actualizar perfil", error);
    }
  }, []);

  const login = useCallback(async (data: LoginRequest) => {
    const profile = await loginAsBuyer(data);
    setUser(profile);
    setRestoreFailed(false);
    return profile;
  }, []);

  const register = useCallback(async (data: RegisterUserRequest) => {
    return authService.registerUser(data);
  }, []);

  const logout = useCallback(async () => {
    await clearSession("logout");
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: user !== null,
        isUser: isBuyerRole(user?.role),
        restoreFailed,
        login,
        register,
        logout,
        refreshSession,
        retryRestore,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
