/** Pruebas de la regla para solicitar devoluciones. */
import { canRequestItemReturn } from "../returnStatus";

it("permite devolver un ítem de un pedido entregado sin devolución previa", () => {
  expect(canRequestItemReturn("delivered", "item-1", [])).toBe(true);
});

it.each(["pending", "paid", "processing", "shipped", "cancelled"] as const)(
  "no permite devolver en estado %s",
  (status) => {
    expect(canRequestItemReturn(status, "item-1", [])).toBe(false);
  },
);

it("no permite una segunda devolución del mismo ítem", () => {
  expect(canRequestItemReturn("delivered", "item-1", [{ orderItemId: "item-1" }])).toBe(false);
  expect(canRequestItemReturn("delivered", "item-2", [{ orderItemId: "item-1" }])).toBe(true);
});
