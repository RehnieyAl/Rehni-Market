/** Devoluciones del comprador: solicitar la devolución de un ítem de un pedido entregado. */
import { api } from "./client";

export async function requestReturn(
  orderId: string,
  payload: { orderItemId: string; reason: string },
): Promise<void> {
  await api.post(`/orders/${orderId}/returns`, payload);
}
