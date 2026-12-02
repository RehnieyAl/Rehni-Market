/** Recorrido completo del comprador con los servicios reales de la app contra un backend QA local; la BD de pruebas se prepara por SQL. */
import axios from "axios";

import * as addressService from "@/api/addressService";
import * as authService from "@/api/authService";
import * as cartService from "@/api/cartService";
import { getCatalogs } from "@/api/catalogService";
import { checkout } from "@/api/checkoutService";
import * as companyService from "@/api/companyService";
import * as favoriteService from "@/api/favoriteService";
import { getActiveAdvertisements, getDailyProducts } from "@/api/homeService";
import * as orderService from "@/api/orderService";
import { getProductDetail } from "@/api/productService";
import * as productsService from "@/api/productsService";
import { requestReturn } from "@/api/returnService";
import * as reviewService from "@/api/reviewService";
import * as walletService from "@/api/walletService";
import { api } from "@/api/client";
import { getApiErrorDetail, isNetworkError } from "@/api/apiError";
import * as session from "@/api/session";
import { RoleNotAllowedError, loginAsBuyer } from "@/features/auth/loginAsBuyer";
import { canRequestItemReturn } from "@/features/returns/returnStatus";
import { ErrorCode } from "@/types/ErrorCode";
import type { PublicProductDetail, PublicProductVariant } from "@/types/product";

import { literal, sql } from "./qaDb";

const RUN = Date.now().toString(36);
const BUYER = {
  full_name: "Comprador QA",
  email: `buyer.${RUN}@qa.example`,
  password: "QaBuyer2026x",
  tell: "3001234567",
};
const NEW_PASSWORD = "QaBuyer2026y";
const SEED_COMPANY = { email: "technova@rehnimarket.example", password: "RehniSeed2026*" };
const OWNER = { email: "owner@qa.example", password: "QaOwner#2026" };

// PNG de 1×1 válido: el backend lo procesa como imagen real.
const PNG_1X1 = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

function latestCode(email: string): string {
  return sql(
    `select c.code from event_codes c join users u on u.id = c.user_id
     where u.email = ${literal(email)} order by c.created_at desc limit 1`,
  );
}

function errorCode(error: unknown): string | undefined {
  return getApiErrorDetail(error)?.code;
}

async function expectApiError(promise: Promise<unknown>, code: string) {
  const error = await promise.then(
    () => null,
    (e: unknown) => e,
  );
  expect(error).not.toBeNull();
  expect(errorCode(error)).toBe(code);
}

function imageForm(field: string, count: number, type = "image/png", name = "evidencia.png") {
  const form = new FormData();
  for (let i = 0; i < count; i += 1) {
    form.append(field, new Blob([PNG_1X1], { type }), name);
  }
  return form;
}

const state: {
  product?: PublicProductDetail;
  variant?: PublicProductVariant;
  addressId?: string;
  deliveredOrderId?: string;
  cancelOrderId?: string;
  reviewId?: string;
} = {};

describe("entorno", () => {
  it("apunta a un backend QA local sano", async () => {
    const { status } = await axios.get(`${process.env.EXPO_PUBLIC_API_URL}/health/database`);
    expect(status).toBe(200);
  });
});

describe("Inicio y catálogo (invitado)", () => {
  it("lista catálogos ordenados con conteo y los 4 accesos de Inicio", async () => {
    const catalogs = await getCatalogs();
    expect(catalogs.length).toBeGreaterThan(0);
    const home = catalogs.slice(0, 4);
    expect(home).toHaveLength(4);
    home.forEach((catalog) => {
      expect(typeof catalog.name).toBe("string");
      expect(typeof catalog.product_count).toBe("number");
    });
  });

  async function catalogWithProducts() {
    const catalogs = await getCatalogs();
    return catalogs.find((catalog) => catalog.product_count > 1)!;
  }

  it("filtra por catálogo, disponibilidad y precio máximo", async () => {
    const catalog = await catalogWithProducts();
    const page = await productsService.getPublicProducts({
      catalogId: catalog.id,
      inStock: true,
      limit: 24,
    });
    expect(page.products.length).toBeGreaterThan(0);
    page.products.forEach((product) => {
      expect(product.catalog_id).toBe(catalog.id);
      expect(product.stock).toBeGreaterThan(0);
    });

    const priced = page.products.map((product) => Number(product.final_price)).filter((p) => p > 0);
    const ceiling = Math.max(...priced);
    const cheap = await productsService.getPublicProducts({
      catalogId: catalog.id,
      maxPrice: ceiling,
      limit: 48,
    });
    expect(cheap.total).toBeGreaterThan(0);
  });

  it("ordena por el mismo precio final que muestra la tarjeta, en todas las páginas", async () => {
    const catalog = await catalogWithProducts();
    for (const [sort, direction] of [["price_asc", 1], ["price_desc", -1]] as const) {
      const prices: number[] = [];
      const ids = new Set<string>();
      let page = 1;
      let totalPages = 1;
      do {
        const result = await productsService.getPublicProducts({
          catalogId: catalog.id,
          sort,
          page,
          limit: 5,
        });
        result.products.forEach((product) => {
          prices.push(Number(product.final_price));
          ids.add(product.id);
        });
        totalPages = result.total_pages;
        page += 1;
      } while (page <= totalPages);

      expect([...prices].sort((a, b) => direction * (a - b))).toEqual(prices);
      expect(ids.size).toBe(prices.length);
    }
  });

  it("filtra por rango con el precio que muestra la tarjeta", async () => {
    const catalog = await catalogWithProducts();
    const all = await productsService.getPublicProducts({ catalogId: catalog.id, limit: 48 });
    const sorted = all.products.map((product) => Number(product.final_price)).sort((a, b) => a - b);
    const [min, max] = [sorted[1], sorted[sorted.length - 2]];

    const ranged = await productsService.getPublicProducts({
      catalogId: catalog.id,
      minPrice: min,
      maxPrice: max,
      limit: 48,
    });
    ranged.products.forEach((product) => {
      expect(Number(product.final_price)).toBeGreaterThanOrEqual(min);
      expect(Number(product.final_price)).toBeLessThanOrEqual(max);
    });
    expect(ranged.total).toBe(sorted.filter((price) => price >= min && price <= max).length);
  });

  it("busca por texto y devuelve vacío para un término inexistente", async () => {
    const any = await productsService.getPublicProducts({ inStock: true, limit: 1 });
    const word = any.products[0].name.split(" ")[0];
    const found = await productsService.getPublicProducts({ search: word });
    expect(found.products.some((product) => product.id === any.products[0].id)).toBe(true);

    const none = await productsService.getPublicProducts({ search: `zzqq${RUN}` });
    expect(none.products).toEqual([]);
    expect(none.total).toBe(0);
  });

  it("pagina sin repetir productos", async () => {
    const first = await productsService.getPublicProducts({ page: 1, limit: 5 });
    const second = await productsService.getPublicProducts({ page: 2, limit: 5 });
    expect(first.total_pages).toBeGreaterThan(1);
    const ids = new Set(first.products.map((product) => product.id));
    second.products.forEach((product) => expect(ids.has(product.id)).toBe(false));
  });

  it("carga ofertas, novedades, destacados y banners", async () => {
    const [offers, news, daily, ads] = await Promise.all([
      productsService.getPublicOffers(1, 6),
      productsService.getPublicNewProducts(1, 6),
      getDailyProducts(4),
      getActiveAdvertisements(),
    ]);
    expect(Array.isArray(offers.products)).toBe(true);
    expect(Array.isArray(news.products)).toBe(true);
    expect(Array.isArray(daily)).toBe(true);
    expect(Array.isArray(ads)).toBe(true);
  });
});

describe("Producto, tienda y reseñas públicas", () => {
  it("abre un producto con variantes en stock y resuelve su variante", async () => {
    const page = await productsService.getPublicProducts({ inStock: true, limit: 48 });
    for (const card of page.products) {
      const detail = await getProductDetail(card.id);
      const variant = detail.variants.find((item) => item.stock >= 3);
      if (variant && detail.variants.length > 0) {
        state.product = detail;
        state.variant = variant;
        break;
      }
    }
    expect(state.product).toBeDefined();
    expect(state.product!.catalog_id).toBeTruthy();
    expect(typeof state.product!.company_is_verified).toBe("boolean");
    expect(state.variant!.options.length).toBeGreaterThan(0);
  });

  it("devuelve PRODUCT_NOT_FOUND para un producto inexistente", async () => {
    await expectApiError(
      getProductDetail("00000000-0000-0000-0000-000000000000"),
      ErrorCode.PRODUCT_NOT_FOUND,
    );
  });

  it("muestra relacionados del mismo catálogo", async () => {
    const related = await productsService.getPublicProducts({
      catalogId: state.product!.catalog_id,
      limit: 9,
    });
    related.products.forEach((product) =>
      expect(product.catalog_id).toBe(state.product!.catalog_id),
    );
  });

  it("muestra la tienda: perfil, reputación y productos con su catálogo", async () => {
    const companyId = state.product!.company_id;
    const [profile, rating, products] = await Promise.all([
      companyService.getPublicCompany(companyId),
      companyService.getCompanyRating(companyId),
      companyService.getCompanyProducts(companyId, 1, 12),
    ]);
    expect(Number.isNaN(Date.parse(profile.created_at))).toBe(false);
    expect(typeof rating.total_reviews).toBe("number");
    expect(products.total).toBe(profile.total_products);
    products.products.forEach((product) => expect(product.catalog_name).toBeTruthy());
  });

  it("devuelve COMPANY_NOT_FOUND para una tienda inexistente", async () => {
    await expectApiError(
      companyService.getPublicCompany("00000000-0000-0000-0000-000000000000"),
      ErrorCode.COMPANY_NOT_FOUND,
    );
  });

  it("lista reseñas públicas del producto", async () => {
    const reviews = await reviewService.getProductReviews(state.product!.id);
    expect(Array.isArray(reviews.items)).toBe(true);
  });
});

describe("Registro, verificación y login", () => {
  it("rechaza el login antes de verificar el correo", async () => {
    await authService.registerUser(BUYER);
    await expectApiError(
      loginAsBuyer({ email: BUYER.email, password: BUYER.password }),
      ErrorCode.EMAIL_NOT_VERIFIED,
    );
    expect(await session.getAccessToken()).toBeNull();
  });

  it("rechaza un código incorrecto y acepta el real", async () => {
    const wrong = latestCode(BUYER.email) === "000000" ? "111111" : "000000";
    const failure = await authService.verifyEmail({ email: BUYER.email, code: wrong }).catch((e) => e);
    expect(failure).toBeInstanceOf(Error);

    await authService.verifyEmail({ email: BUYER.email, code: latestCode(BUYER.email) });
  });

  it("rechaza credenciales inválidas sin guardar tokens", async () => {
    const failure = await loginAsBuyer({ email: BUYER.email, password: "Incorrecta123" }).catch(
      (e) => e,
    );
    expect(failure).toBeInstanceOf(Error);
    expect(await session.getAccessToken()).toBeNull();
  });

  it("inicia sesión como comprador y guarda los tokens", async () => {
    const user = await loginAsBuyer({ email: BUYER.email, password: BUYER.password });
    expect(user.role).toBe("user");
    expect(await session.getAccessToken()).toBeTruthy();
    expect(await session.getRefreshToken()).toBeTruthy();
  });

  it("conserva la acción pendiente para reanudarla tras el login", () => {
    session.setPendingAction({
      type: "ADD_TO_CART",
      productId: state.product!.id,
      variantId: state.variant!.id,
      quantity: 1,
    });
    expect(session.consumePendingAction()?.productId).toBe(state.product!.id);
    expect(session.consumePendingAction()).toBeNull();
  });
});

describe("Rechazo de cuentas que no son de comprador", () => {
  it("rechaza una cuenta company sin guardar sus tokens", async () => {
    const buyerToken = await session.getAccessToken();
    const credentials = { email: SEED_COMPANY.email, password: SEED_COMPANY.password };
    const companyOf = `(select id from users where email = ${literal(SEED_COMPANY.email)})`;

    // Empresa demo del seed: aprobada; el backend emite tokens de company y la app los descarta.
    await expect(loginAsBuyer(credentials)).rejects.toBeInstanceOf(RoleNotAllowedError);
    expect(await session.getAccessToken()).toBe(buyerToken);

    // Empresa en revisión: el backend corta antes de emitir tokens.
    sql(`update company set "CompanyCertificateStatus" = 'PENDING' where user_id = ${companyOf}`);
    await expectApiError(loginAsBuyer(credentials), ErrorCode.COMPANY_PENDING);
    expect(await session.getAccessToken()).toBe(buyerToken);

    sql(`update company set "CompanyCertificateStatus" = 'APPROVED' where user_id = ${companyOf}`);
  });

  it("rechaza la cuenta owner/admin sin guardar sus tokens", async () => {
    const buyerToken = await session.getAccessToken();
    await expect(loginAsBuyer(OWNER)).rejects.toBeInstanceOf(RoleNotAllowedError);
    expect(await session.getAccessToken()).toBe(buyerToken);
  });
});

describe("Sesión: renovación y pérdida de conexión", () => {
  it("renueva el access token vencido con el refresh token y repite la petición", async () => {
    const refresh = await session.getRefreshToken();
    await session.saveTokens("token-vencido", refresh!);
    const profile = await authService.getProfile();
    expect(profile.email).toBe(BUYER.email);
    expect(await session.getAccessToken()).not.toBe("token-vencido");
    expect(await session.getRefreshToken()).toBeTruthy();
  });

  it("un error de red no borra la sesión", async () => {
    const token = await session.getAccessToken();
    const failure = await api
      .get("/auth/me", { baseURL: "http://127.0.0.1:9", timeout: 2000 })
      .catch((e) => e);
    expect(isNetworkError(failure)).toBe(true);
    expect(await session.getAccessToken()).toBe(token);
    const profile = await authService.getProfile();
    expect(profile.email).toBe(BUYER.email);
  });
});

describe("Cuenta y foto de perfil", () => {
  it("edita nombre y teléfono", async () => {
    const updated = await authService.updateMe({ fullName: "Comprador QA Editado", tell: "3109876543" });
    expect(updated.name).toBe("Comprador QA Editado");
    expect(updated.tell).toBe("3109876543");
  });

  it("sube la foto de perfil con el campo photo", async () => {
    await api.patch("/auth/me/photo", imageForm("photo", 1), {
      headers: { "Content-Type": "multipart/form-data" },
    });
    const profile = await authService.getProfile();
    expect(profile.profileImagen).toBeTruthy();
    const { status } = await axios.get(profile.profileImagen!);
    expect(status).toBe(200);
  });
});

describe("Direcciones, favoritos y billetera", () => {
  it("crea, edita, marca predeterminada y elimina direcciones", async () => {
    const base = {
      label: "Casa",
      fullName: "Comprador QA",
      country: "Colombia",
      department: "Antioquia",
      city: "Medellín",
      address: "Calle 10 # 20-30",
      phone: "3001234567",
    };
    const first = await addressService.createAddress({ ...base, isDefault: true });
    const second = await addressService.createAddress({ ...base, label: "Oficina" });
    await addressService.updateAddress(second.id, { address: "Carrera 50 # 10-10" });
    await addressService.setDefaultAddress(second.id);

    const list = await addressService.getAddresses();
    expect(list.find((a) => a.id === second.id)?.isDefault).toBe(true);
    expect(list.find((a) => a.id === first.id)?.isDefault).toBe(false);

    await addressService.deleteAddress(first.id);
    const after = await addressService.getAddresses();
    expect(after.some((a) => a.id === first.id)).toBe(false);
    state.addressId = second.id;
  });

  it("agrega y quita favoritos", async () => {
    await favoriteService.addFavorite(state.product!.id);
    expect((await favoriteService.getFavorites()).some((f) => f.product.id === state.product!.id)).toBe(
      true,
    );
    await favoriteService.removeFavorite(state.product!.id);
    expect((await favoriteService.getFavorites()).some((f) => f.product.id === state.product!.id)).toBe(
      false,
    );
  });

  it("consulta saldo y movimientos vacíos de una cuenta nueva", async () => {
    const wallet = await walletService.getMyWallet();
    expect(Number(wallet.balance)).toBe(0);
    const transactions = await walletService.getMyTransactions(1, 10);
    expect(transactions.items).toEqual([]);
  });
});

describe("Carrito y checkout", () => {
  it("agrega la variante, cambia la cantidad, la quita y vacía el carrito", async () => {
    let cart = await cartService.addToCart({
      productId: state.product!.id,
      variantId: state.variant!.id,
      quantity: 1,
    });
    const item = cart.items.find((entry) => entry.variantId === state.variant!.id)!;
    expect(item).toBeDefined();

    cart = await cartService.updateCartItem(item.id, { quantity: 2 });
    expect(cart.items.find((entry) => entry.id === item.id)?.quantity).toBe(2);
    expect(Number(cart.total)).toBeGreaterThan(0);

    cart = await cartService.removeCartItem(item.id);
    expect(cart.items).toHaveLength(0);

    await cartService.addToCart({ productId: state.product!.id, variantId: state.variant!.id, quantity: 1 });
    cart = await cartService.clearCart();
    expect(cart.items).toHaveLength(0);
  });

  it("rechaza agregar más unidades que el stock", async () => {
    const failure = await cartService
      .addToCart({
        productId: state.product!.id,
        variantId: state.variant!.id,
        quantity: state.variant!.stock + 1000,
      })
      .catch((e) => e);
    expect(failure).toBeInstanceOf(Error);
    expect(errorCode(failure)).toBe(ErrorCode.INSUFFICIENT_STOCK);
  });

  it("rechaza el checkout con saldo insuficiente", async () => {
    await cartService.addToCart({ productId: state.product!.id, variantId: state.variant!.id, quantity: 1 });
    await expectApiError(checkout({ addressId: state.addressId }), ErrorCode.INSUFFICIENT_BALANCE);
  });

  it("paga con RehniCoin, crea el pedido y descuenta el saldo", async () => {
    sql(
      `update wallets set balance = 50000000 where user_id =
       (select id from users where email = ${literal(BUYER.email)})`,
    );
    const before = Number((await walletService.getMyWallet()).balance);

    const summary = await checkout({ addressId: state.addressId });
    expect(summary.orders.length).toBeGreaterThan(0);
    expect(Number(summary.walletBalance)).toBeCloseTo(before - Number(summary.total), 2);
    state.deliveredOrderId = summary.orders[0].id;

    const cart = await cartService.getCart();
    expect(cart.items).toHaveLength(0);
  });

  it("el stock del producto refleja la compra (suma de variantes vivas)", async () => {
    const detail = await getProductDetail(state.product!.id);
    const bought = detail.variants.find((item) => item.id === state.variant!.id)!;
    expect(bought.stock).toBe(state.variant!.stock - 1);
    expect(detail.stock).toBe(detail.variants.reduce((sum, item) => sum + item.stock, 0));
  });

  it("no crea un pedido duplicado al repetir el pago con el carrito vacío", async () => {
    const ordersBefore = (await orderService.getMyOrders(1, 48)).total;
    await expectApiError(checkout({ addressId: state.addressId }), ErrorCode.CART_EMPTY);
    expect((await orderService.getMyOrders(1, 48)).total).toBe(ordersBefore);
  });
});

describe("Pedidos, cancelación y reembolso", () => {
  it("lista el pedido y abre su detalle con dirección e ítems", async () => {
    const orders = await orderService.getMyOrders(1, 10);
    expect(orders.items.some((order) => order.id === state.deliveredOrderId)).toBe(true);
    const detail = await orderService.getMyOrderDetail(state.deliveredOrderId!);
    expect(detail.items.length).toBeGreaterThan(0);
    expect(detail.deliveryAddress).not.toBeNull();
  });

  it("cancela un pedido pagado y reintegra el total a la billetera", async () => {
    await cartService.addToCart({ productId: state.product!.id, variantId: state.variant!.id, quantity: 1 });
    const summary = await checkout({ addressId: state.addressId });
    const order = summary.orders[0];
    const before = Number((await walletService.getMyWallet()).balance);

    const stockBefore = (await getProductDetail(state.product!.id)).stock;
    const cancelled = await orderService.cancelMyOrder(order.id);
    expect(cancelled.status).toBe("cancelled");
    expect((await getProductDetail(state.product!.id)).stock).toBe(stockBefore + 1);
    const after = Number((await walletService.getMyWallet()).balance);
    expect(after).toBeCloseTo(before + Number(order.total), 2);

    const movements = await walletService.getMyTransactions(1, 10);
    expect(movements.items.length).toBeGreaterThanOrEqual(2);
    state.cancelOrderId = order.id;
  });

  it("no permite cancelar dos veces", async () => {
    const failure = await orderService.cancelMyOrder(state.cancelOrderId!).catch((e) => e);
    expect(failure).toBeInstanceOf(Error);
  });

  it("muestra seguimiento con transportadora y guía cuando la empresa despacha", async () => {
    sql(
      `update orders set status = 'SHIPPED', tracking_number = 'QA-${RUN}',
         shipping_carrier_id = (select id from shipping_carriers limit 1)
       where id = ${literal(state.deliveredOrderId!)}`,
    );
    const shipped = await orderService.getMyOrderDetail(state.deliveredOrderId!);
    expect(shipped.status).toBe("shipped");
    expect(shipped.trackingNumber).toBe(`QA-${RUN}`);
    expect(shipped.shippingCarrier).not.toBeNull();
  });
});

describe("Postventa: devolución y reseña", () => {
  it("solicita la devolución de un ítem entregado y la refleja en el pedido", async () => {
    sql(`update orders set status = 'DELIVERED' where id = ${literal(state.deliveredOrderId!)}`);
    const order = await orderService.getMyOrderDetail(state.deliveredOrderId!);
    const item = order.items[0];
    expect(canRequestItemReturn(order.status, item.id, order.returns)).toBe(true);

    await requestReturn(order.id, { orderItemId: item.id, reason: "Llegó con un defecto de fábrica" });
    const after = await orderService.getMyOrderDetail(order.id);
    const entry = after.returns.find((ret) => ret.orderItemId === item.id);
    expect(entry?.status).toBe("pending");
    expect(canRequestItemReturn(after.status, item.id, after.returns)).toBe(false);
  });

  it("no permite una segunda devolución del mismo ítem", async () => {
    const order = await orderService.getMyOrderDetail(state.deliveredOrderId!);
    const failure = await requestReturn(order.id, {
      orderItemId: order.items[0].id,
      reason: "Otra vez",
    }).catch((e) => e);
    expect(failure).toBeInstanceOf(Error);
  });

  it("habilita la reseña tras la entrega y la publica", async () => {
    const eligibility = await reviewService.getReviewEligibility(state.product!.id);
    expect(eligibility.can_review).toBe(true);

    const review = await reviewService.createReview(state.product!.id, 5, "Excelente compra de prueba");
    const list = await reviewService.getProductReviews(state.product!.id);
    expect(list.items.some((item) => item.id === review.id)).toBe(true);

    const after = await reviewService.getReviewEligibility(state.product!.id);
    expect(after.already_reviewed).toBe(true);
    expect(after.my_review_id).toBe(review.id);
    state.reviewId = review.id;
  });

  it("no permite reseñar dos veces el mismo producto", async () => {
    await expectApiError(
      reviewService.createReview(state.product!.id, 4, "Segunda"),
      ErrorCode.REVIEW_ALREADY_EXISTS,
    );
  });

  // Ni la web ni la app editan reseñas (solo crean y eliminan); se verifica el contrato PATCH.
  it("edita la reseña propia", async () => {
    const { data } = await api.patch(`/reviews/${state.reviewId}`, { rating: 3, comment: "Editada" });
    expect(data.rating).toBe(3);
    expect(data.comment).toBe("Editada");
  });

  it("elimina la reseña propia y puede volver a reseñar", async () => {
    await reviewService.deleteReview(state.reviewId!);
    const list = await reviewService.getProductReviews(state.product!.id);
    expect(list.items.some((item) => item.id === state.reviewId)).toBe(false);

    const eligibility = await reviewService.getReviewEligibility(state.product!.id);
    expect(eligibility.already_reviewed).toBe(false);
    expect(eligibility.can_review).toBe(true);

    const again = await reviewService.createReview(state.product!.id, 4, "Otra opinión");
    expect(again.rating).toBe(4);
  });
});

describe("Denuncias con imágenes", () => {
  const post = (form: FormData) =>
    api.post("/reports", form, { headers: { "Content-Type": "multipart/form-data" } });

  function reportForm(targetType: "product" | "company", targetId: string, images: number, type?: string, name?: string) {
    const form = imageForm("evidences", images, type, name);
    form.append("targetType", targetType);
    form.append("targetId", targetId);
    form.append("reason", "Información engañosa (QA)");
    form.append("description", "Prueba de integración");
    return form;
  }

  it("denuncia un producto con 2 evidencias", async () => {
    const { data } = await post(reportForm("product", state.product!.id, 2));
    expect(data.evidences).toHaveLength(2);
  });

  it("denuncia una tienda sin evidencias", async () => {
    const { data } = await post(reportForm("company", state.product!.company_id, 0));
    expect(data.evidences).toHaveLength(0);
  });

  it("rechaza más de 5 evidencias y formatos no permitidos", async () => {
    const tooMany = await post(reportForm("product", state.product!.id, 6)).catch((e) => e);
    expect(tooMany.response?.status).toBeGreaterThanOrEqual(400);
    const gif = await post(reportForm("product", state.product!.id, 1, "image/gif", "x.gif")).catch(
      (e) => e,
    );
    expect(gif.response?.status).toBeGreaterThanOrEqual(400);
  });
});

describe("Recuperación de contraseña y bloqueo", () => {
  it("cambia la contraseña con el código enviado al correo", async () => {
    await session.clearSession("logout");
    await authService.forgotPassword({ email: BUYER.email });
    await authService.resetPassword({
      email: BUYER.email,
      code: latestCode(BUYER.email),
      new_password: NEW_PASSWORD,
    });
    const old = await loginAsBuyer({ email: BUYER.email, password: BUYER.password }).catch((e) => e);
    expect(old).toBeInstanceOf(Error);
    const user = await loginAsBuyer({ email: BUYER.email, password: NEW_PASSWORD });
    expect(user.email).toBe(BUYER.email);
  });

  it("cierra la sesión con aviso cuando la cuenta es bloqueada", async () => {
    const reasons: string[] = [];
    const unsubscribe = session.onSessionCleared((reason) => reasons.push(reason));
    sql(`update users set "isActive" = false where email = ${literal(BUYER.email)}`);

    const failure = await authService.getProfile().catch((e) => e);
    expect(errorCode(failure)).toBe(ErrorCode.USER_BLOCKED);
    expect(reasons).toContain("blocked");
    expect(await session.getAccessToken()).toBeNull();
    expect(session.consumePendingSessionMessage()).toBeTruthy();
    unsubscribe();

    await expectApiError(
      loginAsBuyer({ email: BUYER.email, password: NEW_PASSWORD }),
      ErrorCode.USER_BLOCKED,
    );
  });
});
