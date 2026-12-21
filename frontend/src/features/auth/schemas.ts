import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

export type LoginValues = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({
  email: z
    .email("Enter a valid email address.")
    .max(120, "Email can be at most 120 characters."),
});

export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

/** `new_password` limit mirrors `ResetPasswordRequest` / `ChangePasswordRequest` */
const newPasswordFields = {
  newPassword: z.string().min(8, "Use at least 8 characters."),
  confirmPassword: z.string().min(1, "Repeat your new password."),
};

function passwordsMatch(values: {
  newPassword: string;
  confirmPassword: string;
}) {
  return values.newPassword === values.confirmPassword;
}

const mismatch = {
  message: "Passwords don't match.",
  path: ["confirmPassword"],
};

export const resetPasswordSchema = z
  .object(newPasswordFields)
  .refine(passwordsMatch, mismatch);

export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;

export const changePasswordSchema = z
  .object({
    // ChangePasswordRequest also requires 8+ characters here
    currentPassword: z.string().min(8, "Enter your current password."),
    ...newPasswordFields,
  })
  .refine(passwordsMatch, mismatch)
  .refine((values) => values.newPassword !== values.currentPassword, {
    message: "Choose a password different from your current one.",
    path: ["newPassword"],
  });

export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
