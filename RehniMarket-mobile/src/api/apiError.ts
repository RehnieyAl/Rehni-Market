/** Lectura del formato de error de la API (`detail.code/message`) y registro seguro de fallos. */
import { isAxiosError } from "axios";

export interface ApiErrorDetail {
  code?: string;
  message?: string;
  retry_after?: number;
  expires_in?: number;
  resend_available_in?: number;
}

export function getApiErrorDetail(error: unknown): ApiErrorDetail | undefined {
  if (!isAxiosError(error)) return undefined;
  return error.response?.data?.detail as ApiErrorDetail | undefined;
}

// Un 413 del proxy (cuerpo por encima del tope de Caddy) llega sin JSON ni mensaje.
const STATUS_MESSAGES: Record<number, string> = {
  413: "La imagen supera el máximo de 5 MB.",
  415: "Formato de imagen no admitido.",
};

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (isNetworkError(error)) return "Sin conexión con el servidor. Revisa tu internet e intenta de nuevo.";
  const status = isAxiosError(error) ? error.response?.status : undefined;
  return getApiErrorDetail(error)?.message ?? (status ? STATUS_MESSAGES[status] : undefined) ?? fallback;
}

/** Sin respuesta del servidor: sin internet, timeout o servidor caído. */
export function isNetworkError(error: unknown): boolean {
  return isAxiosError(error) && !error.response;
}

// El AxiosError completo incluye config.headers con el Bearer token: nunca se imprime entero.
export function logApiError(context: string, error: unknown): void {
  if (!__DEV__) return;

  if (isAxiosError(error)) {
    console.warn(
      `[api] ${context}:`,
      error.response?.status ?? "sin respuesta",
      getApiErrorDetail(error)?.code ?? error.code ?? "",
      error.config?.url ?? "",
    );
    return;
  }

  console.warn(`[api] ${context}:`, error instanceof Error ? error.message : String(error));
}
