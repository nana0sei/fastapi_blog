import { QueryClient } from "@tanstack/react-query";

import type { ApiError } from "@/lib/entities/api-error";

// Every query/mutation error is an ApiError (the axios interceptor guarantees it)
declare module "@tanstack/react-query" {
  interface Register {
    defaultError: ApiError;
  }
}

export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        // Retry only network failures and server errors, never 4xx
        retry: (failureCount, error) =>
          failureCount < 2 && (error.status === null || error.status >= 500),
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

/** New client per server render, one shared client in the browser */
export function getQueryClient() {
  if (typeof window === "undefined") return makeQueryClient();
  browserQueryClient ??= makeQueryClient();
  return browserQueryClient;
}
