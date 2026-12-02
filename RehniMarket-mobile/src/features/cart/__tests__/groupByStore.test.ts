/** Pruebas de la agrupación del carrito por tienda y del aviso de pedidos divididos. */
import { groupByStore, ordersNotice } from "../groupByStore";

const line = (id: string, companyId: string) => ({ id, companyId, companyName: `Tienda ${companyId}` });

it("agrupa por tienda conservando el orden de aparición", () => {
  const groups = groupByStore([line("1", "b"), line("2", "a"), line("3", "b")]);
  expect(groups.map((group) => group.companyId)).toEqual(["b", "a"]);
  expect(groups[0].items.map((item) => item.id)).toEqual(["1", "3"]);
  expect(groups[0].companyName).toBe("Tienda b");
});

it("devuelve vacío sin líneas", () => {
  expect(groupByStore([])).toEqual([]);
});

it("avisa la división solo con más de una tienda", () => {
  expect(ordersNotice(1)).toBeNull();
  expect(ordersNotice(3)).toBe("Tu compra se divide en 3 pedidos, uno por tienda; cada tienda envía el suyo.");
});
