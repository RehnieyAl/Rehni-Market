/** Preparación de la suite de integración: SecureStore en memoria y bloqueo de cualquier API que no sea local. */
const apiUrl = process.env.EXPO_PUBLIC_API_URL ?? "";

// La suite crea cuentas, pedidos y denuncias: jamás debe correr contra producción.
if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(apiUrl)) {
  throw new Error(
    `EXPO_PUBLIC_API_URL debe apuntar a un backend QA local (http://127.0.0.1:<puerto>); recibido: "${apiUrl}"`,
  );
}

jest.mock("expo-secure-store", () => {
  const store = new Map<string, string>();
  return {
    getItemAsync: async (key: string) => store.get(key) ?? null,
    setItemAsync: async (key: string, value: string) => {
      store.set(key, value);
    },
    deleteItemAsync: async (key: string) => {
      store.delete(key);
    },
  };
});

jest.mock("expo-image-picker", () => ({}));
