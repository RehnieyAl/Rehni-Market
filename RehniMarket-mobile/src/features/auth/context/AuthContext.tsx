/** Contrato del contexto de sesión del comprador. */
import { createContext } from "react";

import type {
  AuthUser,
  LoginRequest,
  RegisterUserRequest,
  RegisterUserResponse,
} from "@/types/auth";

export interface AuthContextType {
  user: AuthUser | null;

  isLoading: boolean;

  isAuthenticated: boolean;

  isUser: boolean;

  /** Hay tokens guardados pero no se pudo verificar la sesión por falta de conexión. */
  restoreFailed: boolean;

  login(data: LoginRequest): Promise<AuthUser>;

  register(data: RegisterUserRequest): Promise<RegisterUserResponse>;

  logout(): Promise<void>;

  refreshSession(): Promise<void>;

  retryRestore(): Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);
