import { z } from "zod";

/** Mirrors `PostCreate` limits in schemas.py (used for both create and PUT) */
export const postFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Give your post a title.")
    .max(255, "Keep the title under 255 characters."),
  content: z.string().trim().min(1, "Write something before publishing."),
  // Select inputs hold strings; converted to a number on submit
  user_id: z.string().min(1, "Choose who is writing this post."),
});

export type PostFormValues = z.infer<typeof postFormSchema>;
