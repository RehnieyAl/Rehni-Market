/** Inicio de sesión exclusivo para compradores: valida el rol antes de guardar los tokens. */
import * as authService from "@/api/authService";
import { clearSession, saveTokens } from "@/api/session";
import { ROLE_REJECTED_MESSAGE, isBuyerRole } from "@/api/sessionPolicy";
import type { AuthUser, LoginRequest } from "@/types/auth";

export class RoleNotAllowedError extends Error {
  constructor() {
    super(ROLE_REJECTED_MESSAGE);
    this.name = "RoleNotAllowedError";
  }
}

export async function loginAsBuyer(data: LoginRequest): Promise<AuthUser> {
  const tokens = await authService.loginUser(data);

  // Las credenciales de admin o empresa nunca llegan a guardarse en el dispositivo.
  if (!isBuyerRole(tokens.role)) throw new RoleNotAllowedError();

  await saveTokens(tokens.access_token, tokens.refresh_token);

  let profile: AuthUser;
  try {
    profile = await authService.getProfile();
  } catch (error) {
    await clearSession("logout");
    throw error;
  }

  if (!isBuyerRole(profile.role)) {
    await clearSession("role");
    throw new RoleNotAllowedError();
  }

  return profile;
}
