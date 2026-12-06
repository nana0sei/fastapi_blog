"use client";

import { startTransition } from "react";
import { useRouter } from "next/navigation";
import { useProgress } from "react-transition-progress";
import { toast } from "sonner";

import { ConfirmDeleteButton } from "@/components/layout/confirm-delete-button";
import type { User } from "@/lib/entities/user";

import { useDeleteUser } from "../hooks";

export function DeleteUserButton({ user }: { user: User }) {
  const router = useRouter();
  const startProgress = useProgress();
  const deleteUser = useDeleteUser();

  return (
    <ConfirmDeleteButton
      title="Delete this author?"
      description={`${user.username} and all of their posts will be permanently removed. This can’t be undone.`}
      onConfirm={() =>
        deleteUser.mutateAsync(user.id, {
          onSuccess: () => {
            toast.success(`${user.username} deleted`);
            startTransition(() => {
              startProgress();
              router.push("/users");
            });
          },
          onError: (error) => {
            toast.error(
              error.status === 404
                ? "This author was already deleted."
                : error.message,
            );
          },
        })
      }
    />
  );
}
