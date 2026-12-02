/** Reglas de sesión del comprador: qué fallos cierran la sesión y cuáles son temporales (sin red). */
import { isAxiosError } from "axios";

import { ErrorCode } from "@/types/ErrorCode";

export const SESSION_EXPIRED_MESSAGE = "Tu sesión ha expirado. Inicia sesión nuevamente.";
export const ACCOUNT_BLOCKED_MESSAGE =
  "Tu cuenta se encuentra bloqueada. Contacta con un administrador.";
export const ROLE_REJECTED_MESSAGE =
  "Esta aplicación está disponible solo para cuentas de comprador.";

export type SessionEndReason = "logout" | "expired" | "blocked" | "role";

export type RefreshOutcome =
  | { kind: "temporary" }
  | { kind: "ended"; reason: "expired" | "blocked"; message: string };

export function isBuyerRole(role: string | null | undefined): boolean {
  return role === "user";
}

function detailOf(error: unknown): { code?: string; message?: string } | undefined {
  if (!isAxiosError(error)) return undefined;
  return error.response?.data?.detail;
}

/** Mensaje de bloqueo si la respuesta es un 403 USER_BLOCKED; si no, null. */
export function blockedMessageOf(error: unknown): string | null {
  if (!isAxiosError(error) || error.response?.status !== 403) return null;
  const detail = detailOf(error);
  return detail?.code === ErrorCode.USER_BLOCKED
    ? (detail.message ?? ACCOUNT_BLOCKED_MESSAGE)
    : null;
}

// Sin respuesta, timeout, 429 o 5xx son fallos pasajeros: borrar los tokens obligaría a
// iniciar sesión de nuevo por una mala conexión. Solo un rechazo explícito cierra la sesión.
export function classifyRefreshFailure(error: unknown): RefreshOutcome {
  if (!isAxiosError(error) || !error.response) return { kind: "temporary" };

  const blocked = blockedMessageOf(error);
  if (blocked) return { kind: "ended", reason: "blocked", message: blocked };

  const { status } = error.response;
  if (status === 401 || status === 403 || status === 404) {
    return { kind: "ended", reason: "expired", message: SESSION_EXPIRED_MESSAGE };
  }

  return { kind: "temporary" };
}
