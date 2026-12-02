/** Pruebas de la traducción de enlaces de banners web a rutas de la app. */
import { resolveWebLink } from "../webLink";

it.each([null, undefined, "", "   ", "productos", "javascript:alert(1)"])(
  "ignora enlaces vacíos o no soportados: %p",
  (link) => {
    expect(resolveWebLink(link)).toBeNull();
  },
);

it("abre las URL externas en el navegador", () => {
  expect(resolveWebLink("https://ejemplo.com/promo")).toEqual({
    kind: "external",
    url: "https://ejemplo.com/promo",
  });
});

it("traduce el detalle de producto de la web a la ruta móvil", () => {
  expect(resolveWebLink("/products/abc-123")).toEqual({
    kind: "internal",
    pathname: "/(user)/product/[id]",
    params: { id: "abc-123" },
  });
});

it("traduce el perfil de tienda", () => {
  expect(resolveWebLink("/company/xyz/")).toEqual({
    kind: "internal",
    pathname: "/(user)/store/[id]",
    params: { id: "xyz" },
  });
});

it("no abre el panel de empresa como si fuera una tienda", () => {
  expect(resolveWebLink("/company/dashboard")).toBeNull();
});

it("conserva el filtro de categoría del catálogo", () => {
  expect(resolveWebLink("/products?catalog=cat-1&discount=1")).toEqual({
    kind: "internal",
    pathname: "/(user)/products",
    params: { catalogId: "cat-1" },
  });
});

it.each([
  ["/offers", "/(user)/offers"],
  ["/new", "/(user)/new"],
  ["/categories", "/(user)/(tabs)/categories"],
  ["/", "/(user)"],
])("traduce %s", (link, pathname) => {
  expect(resolveWebLink(link)).toEqual({ kind: "internal", pathname });
});

it.each(["/admin/dashboard", "/user/dashboard", "/register-company"])(
  "descarta rutas web sin equivalente móvil: %s",
  (link) => {
    expect(resolveWebLink(link)).toBeNull();
  },
);
