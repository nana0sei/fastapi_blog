"use client";

import { startTransition } from "react";
import { useRouter } from "next/navigation";
import { useProgress } from "react-transition-progress";
import { toast } from "sonner";

import { ConfirmDeleteButton } from "@/components/layout/confirm-delete-button";
import type { ApiError } from "@/lib/entities/api-error";
import type { User } from "@/lib/entities/user";

import { useDeleteUser } from "../hooks";

export function DeleteUserButton({ user }: { user: User }) {
  const router = useRouter();
  const startProgress = useProgress();
  const deleteUser = useDeleteUser();

  return (
    <ConfirmDeleteButton
      title="Delete your account?"
      description={`${user.username} and all of your posts will be permanently removed. This can’t be undone.`}
      onConfirm={() =>
        deleteUser.mutateAsync(user.id, {
          onSuccess: () => {
            toast.success("Your account has been deleted");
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
      return "Your session has expired. Sign in again to delete your account.";
    case 403:
      return "You can only delete your own account.";
    case 404:
      return "This account was already deleted.";
    default:
      return error.message;
  }
}
