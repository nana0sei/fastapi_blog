"use client";

import { startTransition } from "react";
import { useRouter } from "next/navigation";
import { useProgress } from "react-transition-progress";
import { toast } from "sonner";

import { ConfirmDeleteButton } from "@/components/layout/confirm-delete-button";
import type { Post } from "@/lib/entities/post";

import { useDeletePost } from "../hooks";

export function DeletePostButton({ post }: { post: Post }) {
  const router = useRouter();
  const startProgress = useProgress();
  const deletePost = useDeletePost();

  return (
    <ConfirmDeleteButton
      title="Delete this post?"
      description={`“${post.title}” will be permanently removed. This can’t be undone.`}
      onConfirm={() =>
        deletePost.mutateAsync(post, {
          onSuccess: () => {
            toast.success("Post deleted");
            startTransition(() => {
              startProgress();
              router.push("/");
            });
          },
          onError: (error) => {
            toast.error(
              error.status === 404
                ? "This post was already deleted."
                : error.message,
            );
          },
        })
      }
    />
  );
}
