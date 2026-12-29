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
import { AuthButton } from "@/features/auth/components/auth-dialog";
import { useCurrentUser } from "@/features/auth/hooks";
import { UserAvatar } from "@/features/users/components/user-avatar";
import type { ApiError } from "@/lib/entities/api-error";
import type { Post } from "@/lib/entities/post";
import type { UserPrivate } from "@/lib/entities/user";

import { useCreatePost, useReplacePost } from "../hooks";
import { postFormSchema, type PostFormValues } from "../schemas";

const FIELDS = ["title", "content"] as const;

/**
 * Creates a post as the signed-in user, or replaces `post` (PUT) when it's
 * theirs. The API takes the author from the session token and answers 403
 * for someone else's post; the checks here only spare a doomed request.
 */
export function PostForm({ post }: { post?: Post }) {
  const { data: me, isPending, error, refetch } = useCurrentUser();

  if (isPending) return <PostFormSkeleton />;

  if (error) {
    return (
      <ErrorState
        title="Couldn't check your session"
        message={error.message}
        onRetry={() => refetch()}
      />
    );
  }

  if (!me) {
    return (
      <EmptyState
        title={post ? "Sign in to edit this review" : "Sign in to write a review"}
        description="You need an account to publish on Logs."
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <AuthButton mode="sign-in">Sign in</AuthButton>
            <AuthButton mode="sign-up" variant="outline">
              Create an account
            </AuthButton>
          </div>
        }
      />
    );
  }

  if (post && post.user_id !== me.id) {
    return (
      <EmptyState
        title="You can only edit your own reviews"
        description={`This review belongs to ${post.author.username}.`}
        action={
          <Button asChild variant="outline">
            <Link href={`/posts/${post.id}`}>Back to the review</Link>
          </Button>
        }
      />
    );
  }

  return <PostFormFields me={me} post={post} />;
}

function PostFormFields({ me, post }: { me: UserPrivate; post?: Post }) {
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
    },
  });

  function onSubmit(payload: PostFormValues) {
    const callbacks = {
      onSuccess: (saved: Post) => {
        toast.success(post ? "Changes saved" : "Review published");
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
        if (mapped) return;
        // 401: the session expired. useCurrentUser is now null, so the
        // sign-in prompt replaces the form; the toast explains why
        if (error.status === 401) {
          toast.error("Your session has expired. Sign in again to save.");
          return;
        }
        toast.error(
          error.status === 403
            ? "You can only edit your own reviews."
            : error.message,
        );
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
        <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
          <UserAvatar user={me} size="sm" />
          <span>
            Writing as{" "}
            <span className="font-medium text-foreground">{me.username}</span>
          </span>
        </div>
        <Controller
          name="title"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="post-title">Title</FieldLabel>
              <Input
                {...field}
                id="post-title"
                placeholder="What did you think, in one line?"
                className="h-14 font-heading text-xl md:text-2xl"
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
              <FieldLabel htmlFor="post-content">Your review</FieldLabel>
              <MarkdownEditor
                id="post-content"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                placeholder="What worked, what didn’t, and who is it for?"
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
      {["h-14 w-full", "h-96 w-full"].map((size) => (
        <div key={size} className="space-y-3">
          <Skeleton className="h-4 w-16" />
          <Skeleton className={size} />
        </div>
      ))}
    </div>
  );
}
