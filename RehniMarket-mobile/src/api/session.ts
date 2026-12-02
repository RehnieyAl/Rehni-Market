/** Sesión en SecureStore (tokens), aviso pendiente para el login y acción a reanudar tras iniciar sesión. */
import * as SecureStore from "expo-secure-store";

import type { SessionEndReason } from "./sessionPolicy";

const ACCESS_TOKEN_KEY = "accessToken";
const REFRESH_TOKEN_KEY = "refreshToken";
// Versiones anteriores guardaban el rol en el dispositivo; el rol ahora sale solo de /auth/me.
const LEGACY_ROLE_KEY = "role";

export async function getAccessToken(): Promise<string | null> {
  return SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
}

export async function getRefreshToken(): Promise<string | null> {
  return SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
}

export async function saveTokens(accessToken: string, refreshToken: string): Promise<void> {
  await Promise.all([
    SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken),
    SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken),
  ]);
}

type SessionListener = (reason: SessionEndReason) => void;
const sessionClearedListeners = new Set<SessionListener>();

export function onSessionCleared(listener: SessionListener): () => void {
  sessionClearedListeners.add(listener);
  return () => sessionClearedListeners.delete(listener);
}

// allSettled: aunque falle el borrado de una clave, la app debe quedar sin sesión en memoria.
export async function clearSession(reason: SessionEndReason = "logout"): Promise<void> {
  await Promise.allSettled([
    SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
    SecureStore.deleteItemAsync(LEGACY_ROLE_KEY),
  ]);

  sessionClearedListeners.forEach((listener) => listener(reason));
}

let pendingSessionMessage: string | null = null;

export function setPendingSessionMessage(message: string): void {
  pendingSessionMessage = message;
}

export function consumePendingSessionMessage(): string | null {
  const message = pendingSessionMessage;
  pendingSessionMessage = null;
  return message;
}

export type PendingAction = {
  type: "ADD_TO_CART";
  productId: string;
  variantId: string | null;
  quantity: number;
};

let pendingAction: PendingAction | null = null;

export function setPendingAction(action: PendingAction): void {
  pendingAction = action;
}

export function peekPendingAction(): PendingAction | null {
  return pendingAction;
}

export function consumePendingAction(): PendingAction | null {
  const action = pendingAction;
  pendingAction = null;
  return action;
}
