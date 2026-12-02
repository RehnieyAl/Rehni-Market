/** Pruebas del login de comprador: el rol se valida antes de guardar credenciales en el dispositivo. */
import * as authService from "@/api/authService";
import * as session from "@/api/session";

import { RoleNotAllowedError, loginAsBuyer } from "../loginAsBuyer";

jest.mock("@/api/authService");
jest.mock("@/api/session");

const loginUser = jest.mocked(authService.loginUser);
const getProfile = jest.mocked(authService.getProfile);
const saveTokens = jest.mocked(session.saveTokens);
const clearSession = jest.mocked(session.clearSession);

const CREDENTIALS = { email: "comprador@correo.com", password: "secreta" };
const PROFILE = { email: CREDENTIALS.email, name: "Comprador", role: "user", tell: "3000000000", profileImagen: null } as const;

beforeEach(() => {
  jest.resetAllMocks();
});

it("guarda los tokens y devuelve el perfil de un comprador", async () => {
  loginUser.mockResolvedValue({ access_token: "a", refresh_token: "r", role: "user" });
  getProfile.mockResolvedValue(PROFILE);

  await expect(loginAsBuyer(CREDENTIALS)).resolves.toEqual(PROFILE);

  expect(saveTokens).toHaveBeenCalledWith("a", "r");
  expect(clearSession).not.toHaveBeenCalled();
});

it.each(["company", "admin", "owner"] as const)(
  "rechaza el rol %s sin guardar ningún token",
  async (role) => {
    loginUser.mockResolvedValue({ access_token: "a", refresh_token: "r", role });

    await expect(loginAsBuyer(CREDENTIALS)).rejects.toBeInstanceOf(RoleNotAllowedError);

    expect(saveTokens).not.toHaveBeenCalled();
    expect(getProfile).not.toHaveBeenCalled();
  },
);

it("si /auth/me reporta otro rol, borra los tokens recién guardados", async () => {
  loginUser.mockResolvedValue({ access_token: "a", refresh_token: "r", role: "user" });
  getProfile.mockResolvedValue({ ...PROFILE, role: "company" });

  await expect(loginAsBuyer(CREDENTIALS)).rejects.toBeInstanceOf(RoleNotAllowedError);

  expect(clearSession).toHaveBeenCalledWith("role");
});

it("si falla /auth/me tras guardar los tokens, no deja credenciales huérfanas", async () => {
  loginUser.mockResolvedValue({ access_token: "a", refresh_token: "r", role: "user" });
  getProfile.mockRejectedValue(new Error("sin red"));

  await expect(loginAsBuyer(CREDENTIALS)).rejects.toThrow("sin red");

  expect(clearSession).toHaveBeenCalledWith("logout");
});

it("propaga el error del backend (credenciales inválidas, bloqueo) sin guardar nada", async () => {
  const backendError = new Error("Correo o contraseña incorrecta");
  loginUser.mockRejectedValue(backendError);

  await expect(loginAsBuyer(CREDENTIALS)).rejects.toBe(backendError);

  expect(saveTokens).not.toHaveBeenCalled();
});
