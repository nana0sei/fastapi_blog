"use client";

import { startTransition } from "react";
import { useRouter } from "next/navigation";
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

import { useCreateUser } from "../hooks";
import { createUserSchema, type CreateUserValues } from "../schemas";

const FIELDS = ["username", "email"] as const;

export function UserForm() {
  const router = useRouter();
  const startProgress = useProgress();
  const createUser = useCreateUser();

  const form = useForm<CreateUserValues>({
    resolver: zodResolver(createUserSchema),
    defaultValues: { username: "", email: "" },
  });

  function onSubmit(values: CreateUserValues) {
    createUser.mutate(values, {
      onSuccess: (user) => {
        toast.success(`Welcome aboard, ${user.username}!`);
        startTransition(() => {
          startProgress();
          router.push(`/users/${user.id}`);
        });
      },
      onError: (error) => {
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
            form.setError(field, { message: error.message }, { shouldFocus: true });
            mapped = true;
          }
        }
        if (!mapped) toast.error(error.message);
      },
    });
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
              <FieldDescription>Shown on every post you write.</FieldDescription>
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
          <Button type="submit" size="lg" disabled={createUser.isPending}>
            {createUser.isPending ? "Creating…" : "Create author"}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
}
