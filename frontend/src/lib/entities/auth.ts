/** Mirrors `Token` in schemas.py (only the Next.js server sees it) */
export interface Token {
  access_token: string;
  token_type: string;
}

/** Body of the Next.js `POST /api/auth/login` route */
export interface LoginCredentials {
  email: string;
  password: string;
}

/** Mirrors `ForgotPasswordRequest` in schemas.py */
export interface ForgotPasswordRequest {
  email: string;
}

/** Mirrors `ResetPasswordRequest` in schemas.py */
export interface ResetPasswordRequest {
  token: string;
  new_password: string;
}

/** Mirrors `ChangePasswordRequest` in schemas.py */
export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
}

/**
 * What `/forgot-password`, `/reset-password` and `/me/password` return.
 * There's no Pydantic schema for it: the routes return a plain dict.
 */
export interface MessageResponse {
  message: string;
}
