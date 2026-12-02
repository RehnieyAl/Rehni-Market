/** Cliente HTTP de la API: Bearer token, timeout y renovación de sesión ante 401 con cierre solo por rechazo explícito. */
import { create } from "axios";
import type { AxiosError, InternalAxiosRequestConfig } from "axios";

import { env } from "@/config/env";
import type { TokenResponse } from "@/types/auth";

import {
  clearSession,
  getAccessToken,
  getRefreshToken,
  saveTokens,
  setPendingSessionMessage,
} from "./session";
import {
  ROLE_REJECTED_MESSAGE,
  SESSION_EXPIRED_MESSAGE,
  blockedMessageOf,
  classifyRefreshFailure,
  isBuyerRole,
} from "./sessionPolicy";
import type { SessionEndReason } from "./sessionPolicy";

export const REQUEST_TIMEOUT_MS = 15_000;

export const api = create({ baseURL: env.apiUrl, timeout: REQUEST_TIMEOUT_MS });

// Sin interceptores: si el refresh pasara por `api`, un 401 suyo volvería a pedir refresh.
const refreshClient = create({ baseURL: env.apiUrl, timeout: REQUEST_TIMEOUT_MS });

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

api.interceptors.request.use(async (config) => {
  const token = await getAccessToken();

  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }

  return config;
});

let refreshPromise: Promise<TokenResponse> | null = null;

// Varias peticiones con 401 a la vez comparten un solo refresh (el backend rota el refresh token).
function performRefresh(refreshToken: string): Promise<TokenResponse> {
  if (!refreshPromise) {
    refreshPromise = refreshClient
      .post<TokenResponse>("/auth/refresh", { refresh_token: refreshToken })
      .then((res) => res.data)
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

let endingSession = false;

async function endSession(reason: SessionEndReason, message: string): Promise<void> {
  if (endingSession) return;
  endingSession = true;

  try {
    setPendingSessionMessage(message);
    await clearSession(reason);
  } finally {
    endingSession = false;
  }
}

api.interceptors.response.use(
  (response) => response,

  async (error: AxiosError) => {
    const originalRequest = error.config as RetriableConfig | undefined;

    // Solo las peticiones autenticadas pueden cerrar la sesión: un 401/403 del login o de
    // rutas públicas es un error de formulario, no una sesión vencida.
    const authenticated = Boolean(originalRequest?.headers?.has("Authorization"));
    const url = originalRequest?.url ?? "";
    const authFlow = url.startsWith("/auth/") && !url.startsWith("/auth/me");

    if (!originalRequest || !authenticated || authFlow || !error.response) {
      return Promise.reject(error);
    }

    const blockedMessage = blockedMessageOf(error);
    if (blockedMessage) {
      await endSession("blocked", blockedMessage);
      return Promise.reject(error);
    }

    if (error.response.status !== 401) {
      return Promise.reject(error);
    }

    if (originalRequest._retry) {
      await endSession("expired", SESSION_EXPIRED_MESSAGE);
      return Promise.reject(error);
    }

    const refreshToken = await getRefreshToken();

    if (!refreshToken) {
      await endSession("expired", SESSION_EXPIRED_MESSAGE);
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    let tokens: TokenResponse;
    try {
      tokens = await performRefresh(refreshToken);
    } catch (refreshError) {
      const outcome = classifyRefreshFailure(refreshError);

      if (outcome.kind === "ended") {
        await endSession(outcome.reason, outcome.message);
        return Promise.reject(error);
      }

      return Promise.reject(refreshError);
    }

    if (!isBuyerRole(tokens.role)) {
      await endSession("role", ROLE_REJECTED_MESSAGE);
      return Promise.reject(error);
    }

    await saveTokens(tokens.access_token, tokens.refresh_token);
    originalRequest.headers.set("Authorization", `Bearer ${tokens.access_token}`);

    return api(originalRequest);
  },
);
