"use client";

import { Link } from "react-transition-progress/next";

import { EmptyState } from "@/components/layout/empty-state";
import { ErrorState } from "@/components/layout/error-state";
import { Button } from "@/components/ui/button";

import { useUsers } from "../hooks";
import { UserListItem, UserListSkeleton } from "./user-list-item";

export function AuthorList() {
  const { data: users, isPending, error, refetch } = useUsers();

  if (isPending) return <UserListSkeleton />;

  if (error) {
    return (
      <ErrorState
        title="Couldn't load authors"
        message={error.message}
        onRetry={() => refetch()}
      />
    );
  }

  if (users.length === 0) {
    return (
      <EmptyState
        title="No authors yet"
        description="Create the first author so they can start writing."
        action={
          <Button asChild>
            <Link href="/users/new">Add an author</Link>
          </Button>
        }
      />
    );
  }

  return (
    <ul className="divide-y">
      {users.map((user) => (
        <UserListItem key={user.id} user={user} />
      ))}
    </ul>
  );
}
