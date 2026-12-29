"use client";

import { startTransition } from "react";
import { useRouter } from "next/navigation";
import { useProgress } from "react-transition-progress";
import { toast } from "sonner";

import { ConfirmDeleteButton } from "@/components/layout/confirm-delete-button";
import type { ApiError } from "@/lib/entities/api-error";
import type { Post } from "@/lib/entities/post";

import { useDeletePost } from "../hooks";

export function DeletePostButton({ post }: { post: Post }) {
  const router = useRouter();
  const startProgress = useProgress();
  const deletePost = useDeletePost();

  return (
    <ConfirmDeleteButton
      title="Delete this review?"
      description={`“${post.title}” will be permanently removed. This can’t be undone.`}
      onConfirm={() =>
        deletePost.mutateAsync(post, {
          onSuccess: () => {
            toast.success("Review deleted");
            startTransition(() => {
              startProgress();
              router.push("/");
            });
          },
          onError: (error) => {
            toast.error(deleteErrorMessage(error));
          },
        })
      }
    />
  );
}

function deleteErrorMessage(error: ApiError) {
  switch (error.status) {
    case 401:
      return "Your session has expired. Sign in again to delete this review.";
    case 403:
      return "You can only delete your own reviews.";
    case 404:
      return "This review was already deleted.";
    default:
      return error.message;
  }
}
