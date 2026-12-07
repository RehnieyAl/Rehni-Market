import { StrictMode } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

import RequireAuth from "./RequireAuth";
import { AuthContext } from "@/features/public/auth/context/AuthContext";
import type { AuthContextType } from "@/features/public/auth/types/auth";
import { AlertContext } from "@/shared/components/alert/AlertContext";
import AlertProvider from "@/shared/components/alert/AlertProvider";

const ACCESS_DENIED = "Acceso denegado: tu cuenta no tiene permiso para entrar a esa sección.";

const baseValue: AuthContextType = {
  status: "unauthenticated",
  accessToken: null,
  refreshToken: null,
  role: null,
  user: null,
  login: async () => {},
  logout: () => {},
  refreshProfile: async () => {},
  signedOutByUser: false,
};

function routes(path: string, value: Partial<AuthContextType>) {
  return (
    <AuthContext.Provider value={{ ...baseValue, ...value }}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/" element={<p>STORE HOME</p>} />
          <Route path="/login" element={<p>LOGIN PAGE</p>} />
          <Route
            path="/admin/dashboard"
            element={
              <RequireAuth area="admin">
                <p>ADMIN AREA</p>
              </RequireAuth>
            }
          />
          <Route
            path="/company/dashboard"
            element={
              <RequireAuth area="company">
                <p>COMPANY AREA</p>
              </RequireAuth>
            }
          />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

function renderAt(path: string, value: Partial<AuthContextType>) {
  return render(routes(path, value));
}

function renderWithAlertSpy(path: string, value: Partial<AuthContextType>) {
  const showAlert = vi.fn();
  render(
    <StrictMode>
      <AlertContext.Provider value={{ showAlert, closeAlert: vi.fn() }}>
        {routes(path, value)}
      </AlertContext.Provider>
    </StrictMode>,
  );
  return showAlert;
}

describe("RequireAuth", () => {
  it("shows a loading state while the session is being resolved", () => {
    renderAt("/admin/dashboard", { status: "loading" });

    expect(screen.getByRole("status")).toBeDefined();
    expect(screen.queryByText("ADMIN AREA")).toBeNull();
  });

  it("sends an unauthenticated visitor to the login page", () => {
    renderAt("/admin/dashboard", { status: "unauthenticated", role: null });

    expect(screen.getByText("LOGIN PAGE")).toBeDefined();
  });

  it("renders the area when the role matches", () => {
    renderAt("/admin/dashboard", {
      status: "authenticated",
      role: "admin",
      accessToken: "t",
    });

    expect(screen.getByText("ADMIN AREA")).toBeDefined();
  });

  it("bounces a company session out of the admin area to its own dashboard", () => {
    renderAt("/admin/dashboard", {
      status: "authenticated",
      role: "company",
      accessToken: "t",
    });

    expect(screen.getByText("COMPANY AREA")).toBeDefined();
    expect(screen.queryByText("ADMIN AREA")).toBeNull();
  });

  it("bounces an admin session out of the company area", () => {
    renderAt("/company/dashboard", {
      status: "authenticated",
      role: "admin",
      accessToken: "t",
    });

    expect(screen.queryByText("COMPANY AREA")).toBeNull();
  });

  it("sends a buyer that hits the admin area back to the store home", () => {
    renderAt("/admin/dashboard", {
      status: "authenticated",
      role: "user",
      accessToken: "t",
    });

    expect(screen.getByText("STORE HOME")).toBeDefined();
  });

  describe("acceso denegado (RF-06, escenario 6)", () => {
    it("muestra el aviso en pantalla y redirige al inicio del rol", () => {
      render(
        <AlertProvider>
          {routes("/admin/dashboard", { status: "authenticated", role: "company", accessToken: "t" })}
        </AlertProvider>,
      );

      expect(screen.getByRole("alert").textContent).toContain(ACCESS_DENIED);
      expect(screen.getByText("COMPANY AREA")).toBeDefined();
      expect(screen.queryByText("ADMIN AREA")).toBeNull();
    });

    it("avisa una sola vez por intento, también con StrictMode", () => {
      const showAlert = renderWithAlertSpy("/admin/dashboard", {
        status: "authenticated",
        role: "user",
        accessToken: "t",
      });

      expect(showAlert).toHaveBeenCalledTimes(1);
      expect(showAlert).toHaveBeenCalledWith("error", ACCESS_DENIED);
      expect(screen.getByText("STORE HOME")).toBeDefined();
    });

    it("no avisa cuando el rol sí tiene acceso", () => {
      const showAlert = renderWithAlertSpy("/admin/dashboard", {
        status: "authenticated",
        role: "owner",
        accessToken: "t",
      });

      expect(showAlert).not.toHaveBeenCalled();
      expect(screen.getByText("ADMIN AREA")).toBeDefined();
    });

    it("no avisa de acceso denegado a un visitante sin sesión: lo lleva al login", () => {
      const showAlert = renderWithAlertSpy("/admin/dashboard", { status: "unauthenticated", role: null });

      expect(showAlert).not.toHaveBeenCalled();
      expect(screen.getByText("LOGIN PAGE")).toBeDefined();
    });
  });
});
