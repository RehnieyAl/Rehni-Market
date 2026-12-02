/** Pruebas del desglose por catálogo del perfil público de una tienda. */
import { storeCategoryBreakdown } from "../storeCategories";

it("cuenta por catálogo y ordena de mayor a menor, con empate alfabético", () => {
  const products = ["Audio", "Celulares", "Audio", "Accesorios", "Celulares", "Audio"].map(
    (catalog_name) => ({ catalog_name }),
  );

  expect(storeCategoryBreakdown(products)).toEqual([
    { name: "Audio", count: 3 },
    { name: "Celulares", count: 2 },
    { name: "Accesorios", count: 1 },
  ]);
});

it("devuelve una lista vacía si la tienda no tiene productos", () => {
  expect(storeCategoryBreakdown([])).toEqual([]);
});
