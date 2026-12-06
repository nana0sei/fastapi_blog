"use client";

import { startTransition } from "react";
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
import type { User } from "@/lib/entities/user";

import { useCreateUser, useUpdateUser } from "../hooks";
import { createUserSchema, type CreateUserValues } from "../schemas";

const FIELDS = ["username", "email"] as const;

/** Creates an author, or patches `user` (PATCH, changed fields only) when one is given */
export function UserForm({ user }: { user?: User }) {
  const router = useRouter();
  const startProgress = useProgress();
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const isPending = createUser.isPending || updateUser.isPending;

  const form = useForm<CreateUserValues>({
    resolver: zodResolver(createUserSchema),
    defaultValues: { username: user?.username ?? "", email: user?.email ?? "" },
  });

  function goToProfile(id: number) {
    startTransition(() => {
      startProgress();
      router.push(`/users/${id}`);
    });
  }

  function onSubmit(values: CreateUserValues) {
    const callbacks = {
      onSuccess: (saved: User) => {
        toast.success(
          user ? "Profile updated" : `Welcome aboard, ${saved.username}!`,
        );
        goToProfile(saved.id);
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
        if (!mapped) toast.error(error.message);
      },
    };

    if (user) {
      const { dirtyFields } = form.formState;
      const payload = Object.fromEntries(
        FIELDS.filter((name) => dirtyFields[name]).map((name) => [
          name,
          values[name],
        ]),
      );
      // Nothing changed: skip the request
      if (Object.keys(payload).length === 0) {
        goToProfile(user.id);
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
              <FieldLabel htmlFor="user-username">Username</FieldLabel>
              <Input
                {...field}
                id="user-username"
                autoComplete="username"
                aria-invalid={fieldState.invalid}
              />
              <FieldDescription>
                Shown on every post you write.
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
              <FieldLabel htmlFor="user-email">Email</FieldLabel>
              <Input
                {...field}
                id="user-email"
                type="email"
                autoComplete="email"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Field orientation="horizontal" className="justify-end">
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
                : "Create author"}
          </Button>
        </Field>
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
          <Skeleton className="h-8 w-full" />
        </div>
      ))}
    </div>
  );
}
