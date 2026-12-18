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

/** Mirrors `max_upload_size_bytes` in config.py */
export const MAX_PICTURE_BYTES = 5 * 1024 * 1024;

/** What `process_profile_image` in image_utils.py accepts (Pillow decodes it) */
export const PICTURE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
];

/** Checks a picked file before uploading it; the backend checks again */
export const pictureSchema = z
  .instanceof(File)
  .refine((file) => PICTURE_TYPES.includes(file.type), {
    message: "Choose a JPEG, PNG, GIF or WebP image.",
  })
  .refine((file) => file.size <= MAX_PICTURE_BYTES, {
    message: `Images can be at most ${MAX_PICTURE_BYTES / (1024 * 1024)}MB.`,
  });
