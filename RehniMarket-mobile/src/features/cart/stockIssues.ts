/** Disponibilidad de los ítems del carrito: detecta agotados y cantidades por encima del stock actual. */
import type { CartItem } from "@/types/cart";

export type StockIssue = "out_of_stock" | "exceeds_stock";

export function stockIssueOf(item: Pick<CartItem, "quantity" | "availableStock">): StockIssue | null {
  if (item.availableStock <= 0) return "out_of_stock";
  if (item.quantity > item.availableStock) return "exceeds_stock";
  return null;
}

/** El checkout del backend rechaza el carrito completo si un ítem no tiene stock suficiente. */
export function hasStockIssues(items: Pick<CartItem, "quantity" | "availableStock">[]): boolean {
  return items.some((item) => stockIssueOf(item) !== null);
}
