/** Estados de devolución y regla de cuándo el comprador puede solicitarla para un ítem. */
import type { BadgeTone } from "@/components/ui/Badge";
import type { OrderItemReturn, OrderStatus, ReturnStatus } from "@/types/order";

export const RETURN_STATUS_LABEL: Record<ReturnStatus, string> = {
  pending: "En revisión",
  approved: "Aprobada",
  rejected: "Rechazada",
};

export const RETURN_STATUS_TONE: Record<ReturnStatus, BadgeTone> = {
  pending: "warning",
  approved: "success",
  rejected: "danger",
};

export const RETURN_REASON_MIN = 5;
export const RETURN_REASON_MAX = 500;

// Misma regla que la web: pedido entregado y sin devolución previa del ítem (el backend la revalida).
export function canRequestItemReturn(
  orderStatus: OrderStatus,
  itemId: string,
  existingReturns: Pick<OrderItemReturn, "orderItemId">[],
): boolean {
  if (orderStatus !== "delivered") return false;
  return !existingReturns.some((entry) => entry.orderItemId === itemId);
}
