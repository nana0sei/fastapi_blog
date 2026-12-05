"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { EmptyState } from "@/components/layout/empty-state";
import { ErrorState } from "@/components/layout/error-state";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useUsers } from "@/features/users/hooks";
import type { User } from "@/lib/entities/user";

import { useCreatePost } from "../hooks";
import { createPostSchema, type CreatePostValues } from "../schemas";

const FIELDS = ["title", "content", "user_id"] as const;

/**
 * Picks an author from a list because the API has no auth yet.
 * Once it does, drop this wrapper and use the signed-in user's id.
 */
export function PostForm({ defaultAuthorId }: { defaultAuthorId?: string }) {
  const { data: users, isPending, error, refetch } = useUsers();

  if (isPending) return <PostFormSkeleton />;

  if (error) {
    return (
      <ErrorState
        title="Couldn't load authors"
        message={error.message}
        onRetry={() => refetch()}
      />
    );
  }

  if (users.length === 0) {
    return (
      <EmptyState
        title="You need an author first"
        description="Posts belong to an author. Create one, then come back to write."
        action={
          <Button asChild>
            <Link href="/users/new">Add an author</Link>
          </Button>
        }
      />
    );
  }

  const validDefault = users.some((u) => String(u.id) === defaultAuthorId)
    ? defaultAuthorId
    : undefined;

  return <PostFormFields users={users} defaultAuthorId={validDefault} />;
}

function PostFormFields({
  users,
  defaultAuthorId = "",
}: {
  users: User[];
  defaultAuthorId?: string;
}) {
  const router = useRouter();
  const createPost = useCreatePost();

  const form = useForm<CreatePostValues>({
    resolver: zodResolver(createPostSchema),
    defaultValues: { title: "", content: "", user_id: defaultAuthorId },
  });

  function onSubmit(values: CreatePostValues) {
    createPost.mutate(
      { ...values, user_id: Number(values.user_id) },
      {
        onSuccess: (post) => {
          toast.success("Post published");
          router.push(`/posts/${post.id}`);
        },
        onError: (error) => {
          let mapped = false;
          for (const name of FIELDS) {
            const message = error.fieldErrors[name];
            if (message) {
              form.setError(name, { message });
              mapped = true;
            }
          }
          if (!mapped) toast.error(error.message);
        },
      },
    );
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <Controller
          name="user_id"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="post-author">Author</FieldLabel>
              <Select
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
              >
                <SelectTrigger
                  id="post-author"
                  className="w-full sm:w-64"
                  aria-invalid={fieldState.invalid}
                  onBlur={field.onBlur}
                >
                  <SelectValue placeholder="Choose an author" />
                </SelectTrigger>
                <SelectContent>
                  {users.map((user) => (
                    <SelectItem key={user.id} value={String(user.id)}>
                      {user.username}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          name="title"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="post-title">Title</FieldLabel>
              <Input
                {...field}
                id="post-title"
                placeholder="A headline worth reading"
                className="h-12 font-heading text-xl md:text-2xl"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          name="content"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="post-content">Story</FieldLabel>
              <Textarea
                {...field}
                id="post-content"
                placeholder="Tell your story…"
                className="min-h-72 font-serif text-lg leading-relaxed md:text-lg"
                aria-invalid={fieldState.invalid}
              />
              <FieldDescription>
                Plain text. Line breaks are kept.
              </FieldDescription>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Field orientation="horizontal" className="justify-end">
          <Button type="submit" size="lg" disabled={createPost.isPending}>
            {createPost.isPending ? "Publishing…" : "Publish"}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
}

export function PostFormSkeleton() {
  return (
    <div aria-busy className="space-y-7">
      {["h-9 w-64", "h-12 w-full", "h-72 w-full"].map((size) => (
        <div key={size} className="space-y-3">
          <Skeleton className="h-4 w-16" />
          <Skeleton className={size} />
        </div>
      ))}
    </div>
  );
}
