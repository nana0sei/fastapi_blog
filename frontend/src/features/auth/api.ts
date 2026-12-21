import { apiClient } from "@/lib/api-client";
import type { ApiError } from "@/lib/entities/api-error";
import type {
  ChangePasswordRequest,
  ForgotPasswordRequest,
  LoginCredentials,
  MessageResponse,
  ResetPasswordRequest,
} from "@/lib/entities/auth";
import type { UserPrivate } from "@/lib/entities/user";

// Login and logout go to Next.js route handlers (they own the session cookie), not FastAPI
const AUTH_BASE = "/api/auth";

export async function login(credentials: LoginCredentials) {
  const { data } = await apiClient.post<UserPrivate>("/login", credentials, {
    baseURL: AUTH_BASE,
  });
  return data;
}

export async function logout() {
  await apiClient.post("/logout", undefined, { baseURL: AUTH_BASE });
}

/** The signed-in user, or `null` when there's no (valid) session */
export async function getCurrentUser() {
  try {
    const { data } = await apiClient.get<UserPrivate>("/users/me");
    return data;
  } catch (error) {
    if ((error as ApiError).status === 401) return null;
    throw error;
  }
}

/** Always 202 with the same message, whether or not the email has an account */
export async function forgotPassword(body: ForgotPasswordRequest) {
  const { data } = await apiClient.post<MessageResponse>(
    "/users/forgot-password",
    body,
  );
  return data;
}

/** 400 "Invalid or expired reset token" when the link is bad or used */
export async function resetPassword(body: ResetPasswordRequest) {
  const { data } = await apiClient.post<MessageResponse>(
    "/users/reset-password",
    body,
  );
  return data;
}

/** Signed-in only; 400 "Current password is incorrect" */
export async function changePassword(body: ChangePasswordRequest) {
  const { data } = await apiClient.patch<MessageResponse>(
    "/users/me/password",
    body,
  );
  return data;
}
