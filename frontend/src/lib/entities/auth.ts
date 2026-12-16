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
