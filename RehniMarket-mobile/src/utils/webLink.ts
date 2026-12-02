/** Traduce los enlaces de banners (rutas de la web o URL externas) a destinos de la app móvil. */
export type LinkTarget =
  | { kind: "external"; url: string }
  | { kind: "internal"; pathname: string; params?: Record<string, string> };

const PRODUCT_DETAIL = /^\/products\/([^/?#]+)\/?$/;
const COMPANY_PROFILE = /^\/company\/([^/?#]+)\/?$/;

const STATIC_ROUTES: Record<string, string> = {
  "/": "/(user)",
  "/categories": "/(user)/(tabs)/categories",
  "/products": "/(user)/products",
  "/offers": "/(user)/offers",
  "/new": "/(user)/new",
  "/cart": "/(user)/(tabs)/cart",
};

// Los anuncios se configuran desde la web, con sus rutas (/products/:id, /company/:id…), que
// no coinciden con las de expo-router. Una ruta desconocida devuelve null en vez de abrir
// la pantalla "no encontrada".
export function resolveWebLink(link: string | null | undefined): LinkTarget | null {
  const trimmed = link?.trim();
  if (!trimmed) return null;

  if (/^https?:\/\//i.test(trimmed)) return { kind: "external", url: trimmed };
  if (!trimmed.startsWith("/")) return null;

  const [rawPath, query = ""] = trimmed.split("?");
  const path = rawPath.length > 1 ? rawPath.replace(/\/+$/, "") : rawPath;
  const search = new URLSearchParams(query);

  const product = PRODUCT_DETAIL.exec(path);
  if (product) {
    return { kind: "internal", pathname: "/(user)/product/[id]", params: { id: product[1] } };
  }

  const company = COMPANY_PROFILE.exec(path);
  if (company && company[1] !== "dashboard") {
    return { kind: "internal", pathname: "/(user)/store/[id]", params: { id: company[1] } };
  }

  const pathname = STATIC_ROUTES[path];
  if (!pathname) return null;

  const catalog = search.get("catalog");
  if (path === "/products" && catalog) {
    return { kind: "internal", pathname, params: { catalogId: catalog } };
  }

  return { kind: "internal", pathname };
}
