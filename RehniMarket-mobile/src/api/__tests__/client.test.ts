/** Pruebas del cliente HTTP: renovación con refresh, cierre de sesión solo por rechazo explícito y sin bucles. */
import type { AxiosAdapter, AxiosResponse, InternalAxiosRequestConfig } from "axios";

const mockStore = new Map<string, string>();

jest.mock("expo-secure-store", () => ({
  getItemAsync: jest.fn(async (key: string) => mockStore.get(key) ?? null),
  setItemAsync: jest.fn(async (key: string, value: string) => {
    mockStore.set(key, value);
  }),
  deleteItemAsync: jest.fn(async (key: string) => {
    mockStore.delete(key);
  }),
}));

type Reply =
  | { status: number; data?: unknown }
  | { network: true };

type ClientModule = typeof import("../client");
type SessionModule = typeof import("../session");

let calls: { method: string; url: string; auth: string | null }[];
let routes: Map<string, Reply[]>;
let client: ClientModule;
let session: SessionModule;
let endedReasons: string[];

function reply(method: string, url: string, ...replies: Reply[]) {
  routes.set(`${method} ${url}`, replies);
}

// require tras resetModules: cada prueba necesita un cliente nuevo (sin refresh en curso) y
// axios debe tener el adaptador simulado antes de que client.ts cree sus instancias.
function setup() {
  jest.resetModules();
  mockStore.clear();
  calls = [];
  routes = new Map();
  endedReasons = [];

  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const axios = require("axios");
  const { AxiosError } = axios;

  const adapter: AxiosAdapter = async (config: InternalAxiosRequestConfig) => {
    const method = (config.method ?? "get").toUpperCase();
    const url = config.url ?? "";
    calls.push({ method, url, auth: (config.headers.get("Authorization") as string) ?? null });

    const queue = routes.get(`${method} ${url}`) ?? [];
    const next = queue.length > 1 ? queue.shift()! : queue[0];

    if (!next) throw new Error(`Ruta sin respuesta simulada: ${method} ${url}`);
    if ("network" in next) throw new AxiosError("Network Error", AxiosError.ERR_NETWORK, config);

    const response = {
      status: next.status,
      statusText: "",
      data: next.data ?? {},
      headers: {},
      config,
    } as AxiosResponse;

    if (next.status >= 400) {
      throw new AxiosError("http", "ERR_BAD_RESPONSE", config, null, response);
    }
    return response;
  };

  axios.default.defaults.adapter = adapter;

  // eslint-disable-next-line @typescript-eslint/no-require-imports
  client = require("../client");
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  session = require("../session");
  session.onSessionCleared((reason) => endedReasons.push(reason));
}

const NEW_TOKENS = { access_token: "access-2", refresh_token: "refresh-2", role: "user" };

beforeEach(() => {
  setup();
  mockStore.set("accessToken", "access-1");
  mockStore.set("refreshToken", "refresh-1");
});

it("configura un timeout para todas las peticiones", () => {
  expect(client.api.defaults.timeout).toBe(client.REQUEST_TIMEOUT_MS);
  expect(client.REQUEST_TIMEOUT_MS).toBeGreaterThan(0);
});

it("envía el access token como Bearer", async () => {
  reply("GET", "/cart", { status: 200, data: { items: [] } });

  await client.api.get("/cart");

  expect(calls[0].auth).toBe("Bearer access-1");
});

it("ante un 401 renueva los tokens, los guarda y repite la petición", async () => {
  reply("GET", "/cart", { status: 401 }, { status: 200, data: { ok: true } });
  reply("POST", "/auth/refresh", { status: 200, data: NEW_TOKENS });

  const response = await client.api.get("/cart");

  expect(response.data).toEqual({ ok: true });
  expect(calls.map((call) => call.url)).toEqual(["/cart", "/auth/refresh", "/cart"]);
  expect(calls[2].auth).toBe("Bearer access-2");
  expect(mockStore.get("accessToken")).toBe("access-2");
  expect(mockStore.get("refreshToken")).toBe("refresh-2");
  expect(endedReasons).toEqual([]);
});

it("sin red durante el refresh conserva los tokens y no cierra la sesión", async () => {
  reply("GET", "/cart", { status: 401 });
  reply("POST", "/auth/refresh", { network: true });

  await expect(client.api.get("/cart")).rejects.toMatchObject({ code: "ERR_NETWORK" });

  expect(mockStore.get("accessToken")).toBe("access-1");
  expect(mockStore.get("refreshToken")).toBe("refresh-1");
  expect(endedReasons).toEqual([]);
});

it("con el servidor caído (5xx) en el refresh conserva la sesión", async () => {
  reply("GET", "/cart", { status: 401 });
  reply("POST", "/auth/refresh", { status: 503 });

  await expect(client.api.get("/cart")).rejects.toBeDefined();

  expect(mockStore.has("refreshToken")).toBe(true);
  expect(endedReasons).toEqual([]);
});

it("si el refresh token venció, borra las credenciales y avisa al login", async () => {
  reply("GET", "/cart", { status: 401 });
  reply("POST", "/auth/refresh", {
    status: 401,
    data: { detail: { code: "REFRESH_TOKEN_EXPIRED", message: "vencido" } },
  });

  await expect(client.api.get("/cart")).rejects.toBeDefined();

  expect(mockStore.has("accessToken")).toBe(false);
  expect(mockStore.has("refreshToken")).toBe(false);
  expect(endedReasons).toEqual(["expired"]);
  expect(session.consumePendingSessionMessage()).toMatch(/expirado/);
});

it("un 403 USER_BLOCKED cierra la sesión con el mensaje del backend", async () => {
  reply("GET", "/orders", {
    status: 403,
    data: { detail: { code: "USER_BLOCKED", message: "Tu cuenta se encuentra bloqueada." } },
  });

  await expect(client.api.get("/orders")).rejects.toBeDefined();

  expect(mockStore.has("accessToken")).toBe(false);
  expect(endedReasons).toEqual(["blocked"]);
  expect(session.consumePendingSessionMessage()).toBe("Tu cuenta se encuentra bloqueada.");
});

it("si el refresh revela un rol que no es comprador, cierra la sesión", async () => {
  reply("GET", "/cart", { status: 401 });
  reply("POST", "/auth/refresh", { status: 200, data: { ...NEW_TOKENS, role: "company" } });

  await expect(client.api.get("/cart")).rejects.toBeDefined();

  expect(mockStore.has("accessToken")).toBe(false);
  expect(endedReasons).toEqual(["role"]);
});

it("si la petición repetida vuelve a dar 401 no entra en bucle", async () => {
  reply("GET", "/cart", { status: 401 });
  reply("POST", "/auth/refresh", { status: 200, data: NEW_TOKENS });

  await expect(client.api.get("/cart")).rejects.toBeDefined();

  expect(calls.filter((call) => call.url === "/auth/refresh")).toHaveLength(1);
  expect(calls.filter((call) => call.url === "/cart")).toHaveLength(2);
  expect(endedReasons).toEqual(["expired"]);
});

it("varios 401 simultáneos comparten un único refresh", async () => {
  reply("GET", "/cart", { status: 401 }, { status: 200 });
  reply("GET", "/favorites", { status: 401 }, { status: 200 });
  reply("POST", "/auth/refresh", { status: 200, data: NEW_TOKENS });

  await Promise.all([client.api.get("/cart"), client.api.get("/favorites")]);

  expect(calls.filter((call) => call.url === "/auth/refresh")).toHaveLength(1);
  expect(endedReasons).toEqual([]);
});

it("un 403 del login no cierra la sesión (es un error de formulario)", async () => {
  reply("POST", "/auth/login-user", {
    status: 403,
    data: { detail: { code: "USER_BLOCKED", message: "bloqueada" } },
  });

  await expect(client.api.post("/auth/login-user", {})).rejects.toBeDefined();

  expect(mockStore.has("accessToken")).toBe(true);
  expect(endedReasons).toEqual([]);
});

it("sin token, un 401 no intenta refresh", async () => {
  mockStore.clear();
  reply("GET", "/cart", { status: 401 });

  await expect(client.api.get("/cart")).rejects.toBeDefined();

  expect(calls.map((call) => call.url)).toEqual(["/cart"]);
  expect(endedReasons).toEqual([]);
});

it("sin refresh token guardado, un 401 cierra la sesión", async () => {
  mockStore.delete("refreshToken");
  reply("GET", "/cart", { status: 401 });

  await expect(client.api.get("/cart")).rejects.toBeDefined();

  expect(mockStore.has("accessToken")).toBe(false);
  expect(endedReasons).toEqual(["expired"]);
});

it("los errores de red de peticiones normales no tocan la sesión", async () => {
  reply("GET", "/cart", { network: true });

  await expect(client.api.get("/cart")).rejects.toMatchObject({ code: "ERR_NETWORK" });

  expect(mockStore.get("accessToken")).toBe("access-1");
  expect(endedReasons).toEqual([]);
});

it("el cierre de sesión manual borra las credenciales y el rol heredado", async () => {
  mockStore.set("role", "user");

  await session.clearSession("logout");

  expect(mockStore.size).toBe(0);
  expect(endedReasons).toEqual(["logout"]);
});
