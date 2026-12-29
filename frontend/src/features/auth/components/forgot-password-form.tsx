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

import { useForgotPassword } from "../hooks";
import { forgotPasswordSchema, type ForgotPasswordValues } from "../schemas";

/**
 * Asks for a reset link (POST `/users/forgot-password`). The API answers the
 * same way whether or not the email has an account, so the UI does too.
 */
export function ForgotPasswordForm() {
  const forgotPassword = useForgotPassword();

  const form = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  function onSubmit(values: ForgotPasswordValues) {
    forgotPassword.mutate(values, {
      onError: (error) => {
        const message = error.fieldErrors.email;
        if (message) {
          form.setError("email", { message }, { shouldFocus: true });
          return;
        }
        toast.error(error.message);
      },
    });
  }

  if (forgotPassword.isSuccess) {
    return (
      <div className="rounded-xl bg-accent p-6">
        <h2 className="font-heading text-2xl font-semibold">
          Check your inbox
        </h2>
        <p className="mt-2 text-muted-foreground">
          {forgotPassword.data.message} The link expires in an hour.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          You entered{" "}
          <span className="font-medium text-foreground">
            {forgotPassword.variables.email}
          </span>
          . Nothing arrived? Check your spam folder or{" "}
          <button
            type="button"
            className="underline underline-offset-4 hover:text-foreground"
            onClick={() => forgotPassword.reset()}
          >
            try again
          </button>
          .
        </p>
        <Button asChild variant="outline" className="mt-6">
          <Link href="/login">Back to sign in</Link>
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="forgot-email">Email</FieldLabel>
              <Input
                {...field}
                id="forgot-email"
                type="email"
                autoComplete="email"
                autoFocus
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Field>
          <Button type="submit" size="lg" disabled={forgotPassword.isPending}>
            {forgotPassword.isPending ? "Sending…" : "Send reset link"}
          </Button>
          <FieldDescription className="text-center">
            Remembered it?{" "}
            <Link href="/login" className="underline underline-offset-4">
              Back to sign in
            </Link>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  );
}
