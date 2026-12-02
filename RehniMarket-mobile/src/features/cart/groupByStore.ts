/** Agrupa líneas de carrito por tienda en el orden en que aparecen; el checkout crea un pedido por cada grupo. */
export interface StoreGroup<T> {
  companyId: string;
  companyName: string;
  items: T[];
}

export function groupByStore<T extends { companyId: string; companyName: string }>(
  items: T[],
): StoreGroup<T>[] {
  const groups = new Map<string, StoreGroup<T>>();
  for (const item of items) {
    const group = groups.get(item.companyId);
    if (group) {
      group.items.push(item);
    } else {
      groups.set(item.companyId, {
        companyId: item.companyId,
        companyName: item.companyName,
        items: [item],
      });
    }
  }
  return [...groups.values()];
}

export function ordersNotice(storeCount: number): string | null {
  return storeCount > 1
    ? `Tu compra se divide en ${storeCount} pedidos, uno por tienda; cada tienda envía el suyo.`
    : null;
}
