/** Resumen de un pedido por lo que se compró ("Producto y 2 más"): el comprador reconoce productos, no referencias. */
import type { Order } from "@/types/order";

export function orderSummary(order: Pick<Order, "items" | "firstItemName" | "reference">): string {
  const first = order.items[0]?.productName ?? order.firstItemName;
  if (!first) return `Pedido ${order.reference}`;
  const others = order.items.length - 1;
  return others > 0 ? `${first} y ${others} más` : first;
}
