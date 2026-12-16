// Kept apart from hooks.ts so lib/api-client.ts can import it without a cycle
export const authKeys = {
  all: ["auth"] as const,
  me: () => [...authKeys.all, "me"] as const,
};
