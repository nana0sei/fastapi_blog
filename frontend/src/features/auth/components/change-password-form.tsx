"use client";

import { Link } from "react-transition-progress/next";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

import { useChangePassword } from "../hooks";
import { changePasswordSchema, type ChangePasswordValues } from "../schemas";

const FIELDS = [
  { name: "currentPassword", apiName: "current_password" },
  { name: "newPassword", apiName: "new_password" },
] as const;

/** Changes the signed-in user's password (PATCH `/users/me/password`) */
export function ChangePasswordForm() {
  const changePassword = useChangePassword();

  const form = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  function onSubmit(values: ChangePasswordValues) {
    changePassword.mutate(
      {
        current_password: values.currentPassword,
        new_password: values.newPassword,
      },
      {
        onSuccess: (data) => {
          toast.success(data.message);
          form.reset();
        },
        onError: (error) => {
          if (error.status === 400) {
            // "Current password is incorrect"
            form.setError(
              "currentPassword",
              { message: error.message },
              { shouldFocus: true },
            );
            form.resetField("currentPassword", { keepError: true });
            return;
          }
          // 422: per-field messages from Pydantic
          let mapped = false;
          for (const { name, apiName } of FIELDS) {
            const message = error.fieldErrors[apiName];
            if (message) {
              form.setError(name, { message });
              mapped = true;
            }
          }
          if (mapped) return;
          // 401: the session expired and the profile editor swaps in its sign-in prompt
          toast.error(
            error.status === 401
              ? "Your session has expired. Sign in again to change your password."
              : error.message,
          );
        },
      },
    );
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <Controller
          name="currentPassword"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="change-current-password">
                Current password
              </FieldLabel>
              <Input
                {...field}
                id="change-current-password"
                type="password"
                autoComplete="current-password"
                aria-invalid={fieldState.invalid}
              />
              <FieldDescription>
                Forgotten it?{" "}
                <Link
                  href="/forgot-password"
                  className="underline underline-offset-4"
                >
                  Reset it by email
                </Link>
              </FieldDescription>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          name="newPassword"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="change-new-password">
                New password
              </FieldLabel>
              <Input
                {...field}
                id="change-new-password"
                type="password"
                autoComplete="new-password"
                aria-invalid={fieldState.invalid}
              />
              <FieldDescription>At least 8 characters.</FieldDescription>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          name="confirmPassword"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="change-confirm-password">
                Confirm new password
              </FieldLabel>
              <Input
                {...field}
                id="change-confirm-password"
                type="password"
                autoComplete="new-password"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Field orientation="horizontal" className="justify-end">
          <Button type="submit" size="lg" disabled={changePassword.isPending}>
            {changePassword.isPending ? "Updating…" : "Update password"}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
}
