"use client";

import { useState } from "react";
import { Trash2Icon } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

/**
 * A "Delete" button that asks for confirmation first.
 *
 * `onConfirm` should be a `mutateAsync` call: the dialog stays open while it
 * runs and closes once it settles. Handle success and errors in the
 * mutation's callbacks; a rejection here is swallowed. `label` and
 * `pendingLabel` rename the action (e.g. "Remove" / "Removing…").
 */
export function ConfirmDeleteButton({
  title,
  description,
  onConfirm,
  label = "Delete",
  pendingLabel = "Deleting…",
}: {
  label?: string;
  pendingLabel?: string;
  title: string;
  description: React.ReactNode;
  onConfirm: () => Promise<unknown>;
}) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  async function confirm(event: React.MouseEvent) {
    // Keep the dialog open until the request settles
    event.preventDefault();
    setPending(true);
    try {
      await onConfirm();
    } catch {
      // Reported by the caller's onError
    } finally {
      // Also needed on success: Next keeps the page we navigate away from
      // mounted (hidden), so the dialog would still be open on Back
      setPending(false);
      setOpen(false);
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" size="sm">
          <Trash2Icon />
          {label}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={pending}
            onClick={confirm}
          >
            {pending ? pendingLabel : label}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
