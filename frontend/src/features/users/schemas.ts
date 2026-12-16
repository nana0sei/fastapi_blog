import { z } from "zod";

/** Mirrors `UserBase` limits in schemas.py */
const userFields = {
  username: z
    .string()
    .trim()
    .min(1, "Pick a username.")
    .max(32, "Usernames can be at most 32 characters."),
  email: z
    .email("Enter a valid email address.")
    .max(255, "Email can be at most 255 characters."),
};

/** Mirrors `UserCreate` in schemas.py */
export const createUserSchema = z.object({
  ...userFields,
  password: z.string().min(8, "Use at least 8 characters."),
});

/** Editing doesn't touch the password (`UserUpdate` has none); the field stays empty */
export const editUserSchema = z.object({
  ...userFields,
  password: z.string(),
});

export type UserFormValues = z.infer<typeof createUserSchema>;
