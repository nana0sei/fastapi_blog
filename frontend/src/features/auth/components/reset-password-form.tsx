"use client";

import { startTransition } from "react";
import { useRouter } from "next/navigation";
import { Link } from "react-transition-progress/next";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { useProgress } from "react-transition-progress";
import { toast } from "sonner";

import { EmptyState } from "@/components/layout/empty-state";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

import { useResetPassword } from "../hooks";
import { resetPasswordSchema, type ResetPasswordValues } from "../schemas";

function RequestNewLink({ description }: { description: string }) {
  return (
    <EmptyState
      title="This reset link doesn't work"
      description={description}
      action={
        <Button asChild>
          <Link href="/forgot-password">Request a new link</Link>
        </Button>
      }
    />
  );
}

/**
 * Sets a new password from the emailed link (`/reset-password?token=…`,
 * POST `/users/reset-password`), then sends the user to sign in.
 */
export function ResetPasswordForm({ token }: { token?: string }) {
  const router = useRouter();
  const startProgress = useProgress();
  const resetPassword = useResetPassword();

  const form = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  if (!token) {
    return (
      <RequestNewLink description="It's missing its token. Open the link from your email again, or ask for a new one." />
    );
  }

  // "Invalid or expired reset token": the form can't recover from that
  if (resetPassword.error?.status === 400) {
    return (
      <RequestNewLink description="It has expired or has already been used. Reset links last an hour and work once." />
    );
  }

  function onSubmit(values: ResetPasswordValues) {
    resetPassword.mutate(
      { token: token!, new_password: values.newPassword },
      {
        onSuccess: (data) => {
          toast.success(data.message);
          startTransition(() => {
            startProgress();
            router.push("/login");
          });
        },
        onError: (error) => {
          if (error.status === 400) return; // handled by the render above
          const message = error.fieldErrors.new_password;
          if (message) {
            form.setError("newPassword", { message }, { shouldFocus: true });
            return;
          }
          toast.error(error.message);
        },
      },
    );
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <Controller
          name="newPassword"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="reset-new-password">New password</FieldLabel>
              <Input
                {...field}
                id="reset-new-password"
                type="password"
                autoComplete="new-password"
                autoFocus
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
              <FieldLabel htmlFor="reset-confirm-password">
                Confirm new password
              </FieldLabel>
              <Input
                {...field}
                id="reset-confirm-password"
                type="password"
                autoComplete="new-password"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Field>
          <Button
            type="submit"
            size="lg"
            disabled={resetPassword.isPending || resetPassword.isSuccess}
          >
            {resetPassword.isPending ? "Saving…" : "Set new password"}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
}

export function ResetPasswordFormSkeleton() {
  return (
    <div aria-busy className="space-y-7">
      {[0, 1].map((i) => (
        <div key={i} className="space-y-3">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-9 w-full" />
        </div>
      ))}
      <Skeleton className="h-10 w-full" />
    </div>
  );
}
