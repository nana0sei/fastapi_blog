"use client";

import { useSearchParams } from "next/navigation";
import { Link } from "react-transition-progress/next";

import { EmptyState } from "@/components/layout/empty-state";
import { ErrorState } from "@/components/layout/error-state";
import { Pagination } from "@/components/layout/pagination";
import { Button } from "@/components/ui/button";
import { AuthButton } from "@/features/auth/components/auth-dialog";
import { cn, parseSkip } from "@/lib/utils";

import { USERS_PAGE_SIZE, useUsers } from "../hooks";
import { USER_GRID, UserListItem, UserListSkeleton } from "./user-list-item";

/** The page lives in the URL (`/users?skip=10`) so back/forward and links work */
export function AuthorList() {
  const skip = parseSkip(useSearchParams().get("skip"));
  const { data, isPending, isPlaceholderData, error, refetch } =
    useUsers(skip);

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

  if (data.total === 0) {
    return (
      <EmptyState
        title="No authors yet"
        description="Create the first account and start writing reviews."
        action={
          <AuthButton mode="sign-up">Add an author</AuthButton>
        }
      />
    );
  }

  // e.g. an old link to a page that no longer exists after deletions
  if (data.users.length === 0) {
    return (
      <EmptyState
        title="No authors on this page"
        description="This page is past the end of the list."
        action={
          <Button asChild variant="outline">
            <Link href="/users">Back to the first page</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div>
      <ul
        aria-busy={isPlaceholderData}
        className={cn(
          USER_GRID,
          "transition-opacity",
          isPlaceholderData && "opacity-60",
        )}
      >
        {data.users.map((user) => (
          <UserListItem key={user.id} user={user} />
        ))}
      </ul>
      <Pagination
        skip={skip}
        limit={USERS_PAGE_SIZE}
        total={data.total}
        hrefForSkip={(next) => (next === 0 ? "/users" : `/users?skip=${next}`)}
        className="mt-12"
      />
    </div>
  );
}
