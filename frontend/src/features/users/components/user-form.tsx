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
import { Skeleton } from "@/components/ui/skeleton";
import type { ApiError } from "@/lib/entities/api-error";
import { useLogin } from "@/features/auth/hooks";
import type { UserPrivate } from "@/lib/entities/user";

import { useCreateUser, useUpdateUser } from "../hooks";
import {
  createUserSchema,
  editUserSchema,
  type UserFormValues,
} from "../schemas";

const FIELDS = ["username", "email", "password"] as const;
/** What a PATCH may change */
const EDITABLE = ["username", "email"] as const;

/**
 * Signs up (then signs in), or patches your own `user` (PATCH, changed fields
 * only). In the auth dialog the callbacks replace navigating after a sign-up.
 */
export function UserForm({
  user,
  onSignedUp,
  onSignIn,
}: {
  user?: UserPrivate;
  onSignedUp?: () => void;
  onSignIn?: () => void;
}) {
  // Next keeps visited pages mounted but hidden, so fixed ids could clash with the dialog's
  const id = useId();
  const router = useRouter();
  const startProgress = useProgress();
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const login = useLogin();
  const isPending =
    createUser.isPending || updateUser.isPending || login.isPending;

  const form = useForm<UserFormValues>({
    resolver: zodResolver(user ? editUserSchema : createUserSchema),
    defaultValues: {
      username: user?.username ?? "",
      email: user?.email ?? "",
      password: "",
    },
  });

  function navigate(href: string) {
    startTransition(() => {
      startProgress();
      router.push(href);
    });
  }

  function onSubmit(values: UserFormValues) {
    const callbacks = {
      onSuccess: (saved: UserPrivate) => {
        if (user) {
          toast.success("Profile updated");
          navigate(`/users/${saved.id}`);
          return;
        }
        // New account: sign straight in with the same credentials
        login.mutate(
          { email: values.email, password: values.password },
          {
            onSuccess: () => {
              toast.success(`Welcome aboard, ${saved.username}!`);
              if (onSignedUp) onSignedUp();
              else navigate(`/users/${saved.id}`);
            },
            onError: () => {
              toast.success("Account created. Please sign in.");
              if (onSignIn) onSignIn();
              else navigate("/login");
            },
          },
        );
      },
      onError: (error: ApiError) => {
        // 422: per-field messages from Pydantic
        let mapped = false;
        for (const name of FIELDS) {
          const message = error.fieldErrors[name];
          if (message) {
            form.setError(name, { message });
            mapped = true;
          }
        }
        // 400: "Username already exists" / "Email already exists"
        if (error.status === 400) {
          const field = FIELDS.find((name) =>
            error.message.toLowerCase().startsWith(name),
          );
          if (field) {
            form.setError(
              field,
              { message: error.message },
              { shouldFocus: true },
            );
            mapped = true;
          }
        }
        if (mapped) return;
        // 401 on an update: the session expired and useCurrentUser is now
        // null, so the profile editor swaps in its sign-in prompt
        if (error.status === 401) {
          toast.error("Your session has expired. Sign in again to save.");
          return;
        }
        toast.error(
          error.status === 403
            ? "You can only edit your own profile."
            : error.message,
        );
      },
    };

    if (user) {
      const { dirtyFields } = form.formState;
      const payload = Object.fromEntries(
        EDITABLE.filter((name) => dirtyFields[name]).map((name) => [
          name,
          values[name],
        ]),
      );
      // Nothing changed: skip the request
      if (Object.keys(payload).length === 0) {
        navigate(`/users/${user.id}`);
        return;
      }
      updateUser.mutate({ id: user.id, payload }, callbacks);
    } else {
      createUser.mutate(values, callbacks);
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <Controller
          name="username"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={`${id}-username`}>Username</FieldLabel>
              <Input
                {...field}
                id={`${id}-username`}
                autoComplete="username"
                autoFocus={!user}
                aria-invalid={fieldState.invalid}
              />
              <FieldDescription>
                Shown on every review you write.
              </FieldDescription>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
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
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        {!user && (
          <Controller
            name="password"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={`${id}-password`}>Password</FieldLabel>
                <Input
                  {...field}
                  id={`${id}-password`}
                  type="password"
                  autoComplete="new-password"
                  aria-invalid={fieldState.invalid}
                />
                <FieldDescription>At least 8 characters.</FieldDescription>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        )}
        <Field
          orientation={user ? "horizontal" : "vertical"}
          className={user && "justify-end"}
        >
          {user && (
            <Button asChild size="lg" variant="ghost">
              <Link href={`/users/${user.id}`}>Cancel</Link>
            </Button>
          )}
          <Button type="submit" size="lg" disabled={isPending}>
            {user
              ? isPending
                ? "Saving…"
                : "Save changes"
              : isPending
                ? "Creating…"
                : "Create account"}
          </Button>
        </Field>
        {!user && (
          <FieldDescription className="text-center">
            Already have an account?{" "}
            {onSignIn ? (
              <button
                type="button"
                onClick={onSignIn}
                className="underline underline-offset-4 hover:text-foreground"
              >
                Sign in
              </button>
            ) : (
              <Link href="/login" className="underline underline-offset-4">
                Sign in
              </Link>
            )}
          </FieldDescription>
        )}
      </FieldGroup>
    </form>
  );
}

export function UserFormSkeleton() {
  return (
    <div aria-busy className="space-y-7">
      {["username", "email"].map((name) => (
        <div key={name} className="space-y-3">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-11 w-full" />
        </div>
      ))}
    </div>
  );
}
