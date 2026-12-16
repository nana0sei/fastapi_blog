import axios from "axios";

import { authKeys } from "@/features/auth/keys";
import type { ApiError, ApiErrorBody } from "@/lib/entities/api-error";
import { getQueryClient } from "@/lib/query-client";

/** FastAPI's public URL, used for media files (`apiAssetUrl`) */
export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

/**
 * Requests go to the same-origin Next.js proxy (app/api/backend), which
 * attaches the JWT from the encrypted session cookie and forwards to FastAPI.
 */
export const apiClient = axios.create({
  baseURL: "/api/backend",
  headers: { "Content-Type": "application/json" },
  timeout: 10_000,
});

function toApiError(error: unknown): ApiError {
  if (!axios.isAxiosError<ApiErrorBody>(error)) {
    return { status: null, message: "Something went wrong.", fieldErrors: {} };
  }

  // No response at all, or the proxy couldn't reach FastAPI
  if (
    !error.response ||
    error.response.headers["x-backend-unreachable"] === "1"
  ) {
    return {
      status: null,
      message: `Can't reach the API at ${API_URL}. Is the server running?`,
      fieldErrors: {},
    };
  }

  const { status, data } = error.response;
  const detail = data?.detail;

  if (Array.isArray(detail)) {
    const fieldErrors: Record<string, string> = {};
    for (const item of detail) {
      const field = item.loc.at(-1);
      if (field !== undefined) fieldErrors[String(field)] ??= item.msg;
    }
    return { status, message: "Some fields are invalid.", fieldErrors };
  }

  return {
    status,
    message: typeof detail === "string" ? detail : error.message,
    fieldErrors: {},
  };
}

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const apiError = toApiError(error);
    // The proxy has already dropped the session: reflect that everywhere
    if (apiError.status === 401) {
      getQueryClient().setQueryData(authKeys.me(), null);
    }
    return Promise.reject(apiError);
  },
);

/** Turns a resolved file path from the API into an absolute URL */
export function apiAssetUrl(path: string) {
  return `${API_URL}${path}`;
}
