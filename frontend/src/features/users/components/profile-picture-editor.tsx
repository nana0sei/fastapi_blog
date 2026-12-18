"use client";

import { useRef } from "react";
import { CameraIcon } from "lucide-react";
import { toast } from "sonner";

import { ConfirmDeleteButton } from "@/components/layout/confirm-delete-button";
import { Button } from "@/components/ui/button";
import type { ApiError } from "@/lib/entities/api-error";
import type { UserPrivate } from "@/lib/entities/user";

import { useDeleteProfilePicture, useUploadProfilePicture } from "../hooks";
import { PICTURE_TYPES, pictureSchema } from "../schemas";

/**
 * "Change photo" (PATCH `/users/{id}/picture`, multipart) and,
 * once you have one, "Remove" (DELETE `/users/{id}/picture`). The backend
 * crops to a 300×300 JPEG, so any reasonable image works.
 */
export function ProfilePictureEditor({ user }: { user: UserPrivate }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const upload = useUploadProfilePicture();
  const remove = useDeleteProfilePicture();
  const busy = upload.isPending || remove.isPending;

  function onFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Reset so picking the same file again still fires a change
    event.target.value = "";
    if (!file) return;

    const parsed = pictureSchema.safeParse(file);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }

    upload.mutate(
      { id: user.id, file: parsed.data },
      {
        onSuccess: () => toast.success("Profile photo updated"),
        onError: (error) => toast.error(pictureErrorMessage(error, "change")),
      },
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-1">
      <input
        ref={inputRef}
        type="file"
        accept={PICTURE_TYPES.join(",")}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={onFileChange}
      />
      <Button
        variant="outline"
        size="sm"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
      >
        <CameraIcon />
        {upload.isPending ? "Uploading…" : "Change photo"}
      </Button>
      {user.img_file && (
        <ConfirmDeleteButton
          label="Remove"
          pendingLabel="Removing…"
          title="Remove your profile photo?"
          description="Your avatar will go back to the default image."
          onConfirm={() =>
            remove.mutateAsync(user.id, {
              onSuccess: () => toast.success("Profile photo removed"),
              onError: (error) =>
                toast.error(pictureErrorMessage(error, "remove")),
            })
          }
        />
      )}
    </div>
  );
}

function pictureErrorMessage(error: ApiError, action: "change" | "remove") {
  switch (error.status) {
    case 401:
      return `Your session has expired. Sign in again to ${action} your photo.`;
    case 403:
      return `You can only ${action} your own photo.`;
    // 400: too large, not an image, or nothing to remove; the API says which
    default:
      return error.message;
  }
}
