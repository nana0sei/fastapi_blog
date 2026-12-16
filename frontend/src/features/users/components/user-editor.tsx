"use client";

import { Link } from "react-transition-progress/next";

import { EmptyState } from "@/components/layout/empty-state";
import { ErrorState } from "@/components/layout/error-state";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/features/auth/hooks";

import { UserForm, UserFormSkeleton } from "./user-form";

/**
 * Renders the form pre-filled for a partial update (PATCH). Only your own
 * profile: `/users/me` is the only endpoint that returns your email.
 */
export function UserEditor({ id }: { id: number }) {
  const { data: me, isPending, error, refetch } = useCurrentUser();

  if (isPending) return <UserFormSkeleton />;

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
            <Link href="/login">Sign in</Link>
          </Button>
        }
      />
    );
  }

  if (me.id !== id) {
    return (
      <EmptyState
        title="You can only edit your own profile"
        description="This profile belongs to another author."
        action={
          <Button asChild variant="outline">
            <Link href={`/users/${me.id}/edit`}>Edit your profile</Link>
          </Button>
        }
      />
    );
  }

  return (
    <>
      <title>{`Edit ${me.username} · FastAPI Blog`}</title>
      <UserForm user={me} />
    </>
  );
}
