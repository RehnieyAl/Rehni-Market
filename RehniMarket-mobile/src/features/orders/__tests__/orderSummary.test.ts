/** Pruebas del resumen de pedido por productos. */
import { orderSummary } from "../orderSummary";

const item = (productName: string) => ({ productName }) as never;

it("usa el primer producto y cuenta las demás líneas", () => {
  expect(
    orderSummary({ items: [item("Laptop"), item("Mouse"), item("Teclado")], firstItemName: null, reference: "RM-1" }),
  ).toBe("Laptop y 2 más");
});

it("muestra solo el producto si es la única línea", () => {
  expect(orderSummary({ items: [item("Laptop")], firstItemName: null, reference: "RM-1" })).toBe("Laptop");
});

it("cae al nombre resumido o a la referencia sin líneas", () => {
  expect(orderSummary({ items: [], firstItemName: "Audífonos", reference: "RM-1" })).toBe("Audífonos");
  expect(orderSummary({ items: [], firstItemName: null, reference: "RM-000042" })).toBe("Pedido RM-000042");
});
