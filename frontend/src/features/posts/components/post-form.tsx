"use client";

import { Link } from "react-transition-progress/next";
import { startTransition } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { useProgress } from "react-transition-progress";
import { toast } from "sonner";

import { MarkdownEditor } from "@/components/markdown/markdown-editor";
import { EmptyState } from "@/components/layout/empty-state";
import { ErrorState } from "@/components/layout/error-state";
import { Button } from "@/components/ui/button";
import {
  Field,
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
import { useUsers } from "@/features/users/hooks";
import type { ApiError } from "@/lib/entities/api-error";
import type { Post } from "@/lib/entities/post";
import type { User } from "@/lib/entities/user";

import { useCreatePost, useReplacePost } from "../hooks";
import { postFormSchema, type PostFormValues } from "../schemas";

const FIELDS = ["title", "content", "user_id"] as const;

/**
 * Creates a post, or replaces `post` (PUT) when one is given.
 *
 * Picks an author from a list because the API has no auth yet.
 * Once it does, drop this wrapper and use the signed-in user's id.
 */
export function PostForm({
  defaultAuthorId,
  post,
}: {
  defaultAuthorId?: string;
  post?: Post;
}) {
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

  const authorId = post ? String(post.user_id) : defaultAuthorId;
  const validDefault = users.some((u) => String(u.id) === authorId)
    ? authorId
    : undefined;

  return (
    <PostFormFields users={users} defaultAuthorId={validDefault} post={post} />
  );
}

function PostFormFields({
  users,
  defaultAuthorId = "",
  post,
}: {
  users: User[];
  defaultAuthorId?: string;
  post?: Post;
}) {
  const router = useRouter();
  const startProgress = useProgress();
  const createPost = useCreatePost();
  const replacePost = useReplacePost();
  const isPending = createPost.isPending || replacePost.isPending;

  const form = useForm<PostFormValues>({
    resolver: zodResolver(postFormSchema),
    defaultValues: {
      title: post?.title ?? "",
      content: post?.content ?? "",
      user_id: defaultAuthorId,
    },
  });

  function onSubmit(values: PostFormValues) {
    const payload = { ...values, user_id: Number(values.user_id) };
    const callbacks = {
      onSuccess: (saved: Post) => {
        toast.success(post ? "Changes saved" : "Post published");
        startTransition(() => {
          startProgress();
          router.push(`/posts/${saved.id}`);
        });
      },
      onError: (error: ApiError) => {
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
    };

    if (post) {
      replacePost.mutate({ id: post.id, payload }, callbacks);
    } else {
      createPost.mutate(payload, callbacks);
    }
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
              <MarkdownEditor
                id="post-content"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                placeholder="Tell your story…"
                invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Field orientation="horizontal" className="justify-end">
          {post && (
            <Button asChild size="lg" variant="ghost">
              <Link href={`/posts/${post.id}`}>Cancel</Link>
            </Button>
          )}
          <Button type="submit" size="lg" disabled={isPending}>
            {post
              ? isPending
                ? "Saving…"
                : "Save changes"
              : isPending
                ? "Publishing…"
                : "Publish"}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
}

export function PostFormSkeleton() {
  return (
    <div aria-busy className="space-y-7">
      {["h-9 w-64", "h-12 w-full", "h-96 w-full"].map((size) => (
        <div key={size} className="space-y-3">
          <Skeleton className="h-4 w-16" />
          <Skeleton className={size} />
        </div>
      ))}
    </div>
  );
}
