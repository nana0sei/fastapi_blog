"use client";

import { Link } from "react-transition-progress/next";

import { EmptyState } from "@/components/layout/empty-state";
import { ErrorState } from "@/components/layout/error-state";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { ChangePasswordForm } from "@/features/auth/components/change-password-form";
import { useCurrentUser } from "@/features/auth/hooks";

import { DeleteUserButton } from "./delete-user-button";
import { ProfilePictureEditor } from "./profile-picture-editor";
import { UserAvatar } from "./user-avatar";
import { UserForm, UserFormSkeleton } from "./user-form";

/**
 * Edits the signed-in user's own profile (PATCH `/users/{id}`, changed fields
 * only) and photo, and offers account deletion. The API only allows either on yourself,
 * and `/users/me` is the only endpoint that returns your email.
 */
export function ProfileEditor() {
  const { data: me, isPending, error, refetch } = useCurrentUser();

  if (isPending) return <ProfileEditorSkeleton />;

  if (error) {
    return (
      <ErrorState
        title="Couldn't load your profile"
        message={error.message}
        onRetry={() => refetch()}
      />
    );
  }

  if (!me) {
    return (
      <EmptyState
        title="Sign in to edit your profile"
        description="You need to be signed in to make changes."
        action={
          <Button asChild>
            <Link href={`/login?next=${encodeURIComponent("/profile/edit")}`}>
              Sign in
            </Link>
          </Button>
        }
      />
    );
  }

  return (
    <div>
      <title>{`Edit ${me.username} · FastAPI Blog`}</title>

      <div className="mb-8 flex items-center gap-4">
        <UserAvatar user={me} className="size-20 text-2xl" />
        <div className="min-w-0 space-y-2">
          <div>
            <p className="truncate font-heading text-2xl font-semibold">
              {me.username}
            </p>
            <Link
              href={`/users/${me.id}`}
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              View public profile
            </Link>
          </div>
          <ProfilePictureEditor user={me} />
        </div>
      </div>

      <UserForm user={me} />

      <Separator className="my-12" />

      <section aria-labelledby="change-password-heading">
        <h2
          id="change-password-heading"
          className="font-heading text-2xl font-semibold"
        >
          Change password
        </h2>
        <p className="mt-1 mb-6 text-sm text-muted-foreground">
          You&rsquo;ll stay signed in on this device.
        </p>
        <ChangePasswordForm />
      </section>

      <Separator className="my-12" />

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-destructive/30 p-5">
        <div className="min-w-0">
          <h2 className="font-medium">Delete account</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Permanently removes your profile and every post you&rsquo;ve
            written.
          </p>
        </div>
        <DeleteUserButton user={me} />
      </section>
    </div>
  );
}

export function ProfileEditorSkeleton() {
  return (
    <div aria-busy>
      <div className="mb-8 flex items-center gap-4">
        <Skeleton className="size-20 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-4 w-28" />
        </div>
      </div>
      <UserFormSkeleton />
    </div>
  );
}
