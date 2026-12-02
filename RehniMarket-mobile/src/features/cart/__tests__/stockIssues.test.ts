/** Pruebas de las reglas de disponibilidad del carrito. */
import { hasStockIssues, stockIssueOf } from "../stockIssues";

it("detecta productos agotados", () => {
  expect(stockIssueOf({ quantity: 1, availableStock: 0 })).toBe("out_of_stock");
});

it("detecta cantidades mayores al stock disponible", () => {
  expect(stockIssueOf({ quantity: 5, availableStock: 3 })).toBe("exceeds_stock");
});

it("acepta cantidades dentro del stock", () => {
  expect(stockIssueOf({ quantity: 3, availableStock: 3 })).toBeNull();
});

it("marca el carrito con problemas si algún ítem los tiene", () => {
  expect(
    hasStockIssues([
      { quantity: 1, availableStock: 4 },
      { quantity: 2, availableStock: 1 },
    ]),
  ).toBe(true);
  expect(hasStockIssues([{ quantity: 1, availableStock: 4 }])).toBe(false);
  expect(hasStockIssues([])).toBe(false);
});
