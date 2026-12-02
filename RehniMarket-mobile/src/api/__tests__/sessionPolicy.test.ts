/** Pruebas de la política de sesión: qué fallos del refresh cierran la sesión y cuáles son temporales. */
import { AxiosError, AxiosHeaders } from "axios";
import type { AxiosResponse, InternalAxiosRequestConfig } from "axios";

import {
  ACCOUNT_BLOCKED_MESSAGE,
  SESSION_EXPIRED_MESSAGE,
  blockedMessageOf,
  classifyRefreshFailure,
  isBuyerRole,
} from "../sessionPolicy";

const config = { headers: new AxiosHeaders() } as InternalAxiosRequestConfig;

function httpError(status: number, detail?: { code?: string; message?: string }): AxiosError {
  const response = {
    status,
    statusText: "",
    data: detail ? { detail } : {},
    headers: {},
    config,
  } as AxiosResponse;
  return new AxiosError("http", "ERR_BAD_RESPONSE", config, null, response);
}

describe("classifyRefreshFailure", () => {
  it("trata la falta de red como temporal", () => {
    const error = new AxiosError("Network Error", AxiosError.ERR_NETWORK, config);
    expect(classifyRefreshFailure(error)).toEqual({ kind: "temporary" });
  });

  it("trata el timeout como temporal", () => {
    const error = new AxiosError("timeout", AxiosError.ECONNABORTED, config);
    expect(classifyRefreshFailure(error)).toEqual({ kind: "temporary" });
  });

  it.each([429, 500, 502, 503])("trata el %i como temporal", (status) => {
    expect(classifyRefreshFailure(httpError(status))).toEqual({ kind: "temporary" });
  });

  it("trata errores que no son de axios como temporales", () => {
    expect(classifyRefreshFailure(new Error("keystore"))).toEqual({ kind: "temporary" });
  });

  it.each([
    [401, "REFRESH_TOKEN_EXPIRED"],
    [401, "REFRESH_TOKEN_INVALID"],
    [404, "USER_NOT_FOUND"],
  ])("cierra la sesión por vencimiento con %i %s", (status, code) => {
    expect(classifyRefreshFailure(httpError(status, { code }))).toEqual({
      kind: "ended",
      reason: "expired",
      message: SESSION_EXPIRED_MESSAGE,
    });
  });

  it("cierra la sesión por bloqueo con el mensaje del backend", () => {
    const error = httpError(403, { code: "USER_BLOCKED", message: "Cuenta bloqueada." });
    expect(classifyRefreshFailure(error)).toEqual({
      kind: "ended",
      reason: "blocked",
      message: "Cuenta bloqueada.",
    });
  });
});

describe("blockedMessageOf", () => {
  it("usa el mensaje por defecto si el backend no lo envía", () => {
    expect(blockedMessageOf(httpError(403, { code: "USER_BLOCKED" }))).toBe(
      ACCOUNT_BLOCKED_MESSAGE,
    );
  });

  it("ignora otros 403", () => {
    expect(blockedMessageOf(httpError(403, { code: "FORBIDDEN" }))).toBeNull();
  });

  it("ignora USER_BLOCKED con otro status", () => {
    expect(blockedMessageOf(httpError(400, { code: "USER_BLOCKED" }))).toBeNull();
  });
});

describe("isBuyerRole", () => {
  it("solo acepta el rol user", () => {
    expect(isBuyerRole("user")).toBe(true);
    expect(isBuyerRole("company")).toBe(false);
    expect(isBuyerRole("admin")).toBe(false);
    expect(isBuyerRole("owner")).toBe(false);
    expect(isBuyerRole(null)).toBe(false);
    expect(isBuyerRole(undefined)).toBe(false);
  });
});
