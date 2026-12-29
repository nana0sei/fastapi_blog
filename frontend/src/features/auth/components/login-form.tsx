"use client";

import { startTransition, useId } from "react";
import { useRouter } from "next/navigation";
import { Link } from "react-transition-progress/next";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { useProgress } from "react-transition-progress";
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

import { useLogin } from "../hooks";
import { loginSchema, type LoginValues } from "../schemas";

/** Only same-site paths, so `?next=` can't send people elsewhere */
function safeNext(next: string | undefined) {
  return next && /^\/(?![/\\])/.test(next) ? next : "/";
}

/**
 * On `/login` it goes to `next` when done. In the auth dialog the callbacks
 * replace that navigation.
 */
export function LoginForm({
  next,
  onSignedIn,
  onSignUp,
  onForgotPassword,
}: {
  next?: string;
  onSignedIn?: () => void;
  onSignUp?: () => void;
  onForgotPassword?: () => void;
}) {
  // Next keeps visited pages mounted but hidden, so fixed ids could clash with the dialog's
  const id = useId();
  const router = useRouter();
  const startProgress = useProgress();
  const login = useLogin();

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  function onSubmit(values: LoginValues) {
    login.mutate(values, {
      onSuccess: (user) => {
        toast.success(`Welcome back, ${user.username}!`);
        if (onSignedIn) {
          onSignedIn();
          return;
        }
        startTransition(() => {
          startProgress();
          router.push(safeNext(next));
        });
      },
      onError: (error) => {
        if (error.status === 401) {
          // "Invalid email or password": don't hint which one was wrong
          form.setError("password", { message: error.message });
          form.resetField("password", { keepError: true });
          form.setFocus("password");
          return;
        }
        toast.error(error.message);
      },
    });
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={`${id}-email`}>Email</FieldLabel>
              <Input
                {...field}
                id={`${id}-email`}
                type="email"
                autoComplete="email"
                autoFocus
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          name="password"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <div className="flex items-center justify-between gap-4">
                <FieldLabel htmlFor={`${id}-password`}>Password</FieldLabel>
                <Link
                  href="/forgot-password"
                  onClick={onForgotPassword}
                  className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <Input
                {...field}
                id={`${id}-password`}
                type="password"
                autoComplete="current-password"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Field>
          <Button type="submit" size="lg" disabled={login.isPending}>
            {login.isPending ? "Signing in…" : "Sign in"}
          </Button>
          <FieldDescription className="text-center">
            New here?{" "}
            {onSignUp ? (
              <button
                type="button"
                onClick={onSignUp}
                className="underline underline-offset-4 hover:text-foreground"
              >
                Create an account
              </button>
            ) : (
              <Link href="/users/new" className="underline underline-offset-4">
                Create an account
              </Link>
            )}
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  );
}
