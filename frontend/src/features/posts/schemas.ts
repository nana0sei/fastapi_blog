import { z } from "zod";

/** Mirrors `PostCreate` limits in schemas.py (used for both create and PUT); the author comes from the token */
export const postFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Give your review a title.")
    .max(255, "Keep the title under 255 characters."),
  content: z.string().trim().min(1, "Write something before publishing."),
});

export type PostFormValues = z.infer<typeof postFormSchema>;
