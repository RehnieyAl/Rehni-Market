import { AxiosError } from "axios";

import { getApiErrorMessage } from "../apiError";

function httpError(status: number, data?: unknown) {
  const error = new AxiosError("fallo");
  error.response = { status, data } as never;
  return error;
}

describe("getApiErrorMessage con archivos", () => {
  it("usa el mensaje del backend para 413 y 415", () => {
    const message = "Foto de perfil: el archivo supera el máximo de 5 MB.";

    expect(getApiErrorMessage(httpError(413, { detail: { code: "FILE_TOO_LARGE", message } }), "x")).toBe(message);
  });

  it("explica un 413 del proxy sin JSON", () => {
    expect(getApiErrorMessage(httpError(413, "<html>413</html>"), "x")).toBe("La imagen supera el máximo de 5 MB.");
  });

  it("explica un 415 sin detalle", () => {
    expect(getApiErrorMessage(httpError(415), "x")).toBe("Formato de imagen no admitido.");
  });

  it("mantiene el mensaje por defecto para otros errores", () => {
    expect(getApiErrorMessage(httpError(500), "No se pudo subir la imagen.")).toBe("No se pudo subir la imagen.");
  });
});
