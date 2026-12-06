"use client";

import { Link } from "react-transition-progress/next";

import { EmptyState } from "@/components/layout/empty-state";
import { ErrorState } from "@/components/layout/error-state";
import { Button } from "@/components/ui/button";

import { useUser } from "../hooks";
import { UserForm, UserFormSkeleton } from "./user-form";

/** Loads an author and renders the form pre-filled for a partial update (PATCH) */
export function UserEditor({ id }: { id: number }) {
  const { data: user, isPending, error, refetch } = useUser(id);

  if (isPending) return <UserFormSkeleton />;

  if (error?.status === 404) {
    return (
      <EmptyState
        title="Author not found"
        description="There's no author with that id."
        action={
          <Button asChild variant="outline">
            <Link href="/users">See all authors</Link>
          </Button>
        }
      />
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Couldn't load this author"
        message={error.message}
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <>
      <title>{`Edit ${user.username} · FastAPI Blog`}</title>
      <UserForm user={user} />
    </>
  );
}
