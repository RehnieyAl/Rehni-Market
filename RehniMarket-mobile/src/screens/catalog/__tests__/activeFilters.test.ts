/** Pruebas de la traducción de filtros del catálogo a chips removibles. */
import { activeFilters } from "../activeFilters";
import type { CatalogFilters } from "../components/FiltersSheet";

const none: CatalogFilters = {
  catalogId: null,
  minPrice: "",
  maxPrice: "",
  discountOnly: false,
  inStockOnly: false,
};

it("no muestra chips sin filtros", () => {
  expect(activeFilters(none)).toEqual([]);
});

it("nombra la categoría y la limpia", () => {
  expect(activeFilters({ ...none, catalogId: "c1" }, "Celulares")).toEqual([
    { key: "catalog", label: "Celulares", clear: { catalogId: null } },
  ]);
});

it.each([
  [{ minPrice: "100000", maxPrice: "500000" }, "$100.000 a $500.000"],
  [{ minPrice: "100000" }, "Desde $100.000"],
  [{ maxPrice: "500000" }, "Hasta $500.000"],
])("resume el rango de precio %p", (range, label) => {
  const [chip] = activeFilters({ ...none, ...range });
  expect(chip.label).toBe(label);
  expect(chip.clear).toEqual({ minPrice: "", maxPrice: "" });
});

it("incluye ofertas y disponibilidad en el orden de la hoja", () => {
  const chips = activeFilters({ ...none, discountOnly: true, inStockOnly: true });
  expect(chips.map((chip) => chip.label)).toEqual(["En oferta", "Disponibles"]);
});
