import { z } from "zod";

/** Mirrors `UserCreate` limits in schemas.py */
export const createUserSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, "Pick a username.")
    .max(32, "Usernames can be at most 32 characters."),
  email: z
    .email("Enter a valid email address.")
    .max(255, "Email can be at most 255 characters."),
});

export type CreateUserValues = z.infer<typeof createUserSchema>;
