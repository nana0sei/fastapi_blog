import axios from "axios";

import type { ApiError, ApiErrorBody } from "@/lib/entities/api-error";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export const apiClient = axios.create({
  baseURL: `${API_URL}/api`,
  headers: { "Content-Type": "application/json" },
  timeout: 10_000,
});

function toApiError(error: unknown): ApiError {
  if (!axios.isAxiosError<ApiErrorBody>(error)) {
    return { status: null, message: "Something went wrong.", fieldErrors: {} };
  }

  if (!error.response) {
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
  (error) => Promise.reject(toApiError(error)),
);

/** Turns a resolved file path from the API into an absolute URL */
export function apiAssetUrl(path: string) {
  return `${API_URL}${path}`;
}
