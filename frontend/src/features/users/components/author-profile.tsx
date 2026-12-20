"use client";

import { Link } from "react-transition-progress/next";
import { PencilIcon } from "lucide-react";

import { EmptyState } from "@/components/layout/empty-state";
import { ErrorState } from "@/components/layout/error-state";
import { LoadMore } from "@/components/layout/load-more";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser } from "@/features/auth/hooks";
import {
  PostList,
  PostListSkeleton,
} from "@/features/posts/components/post-list";
import type { User } from "@/lib/entities/user";

import { useUser, useUserPosts } from "../hooks";
import { UserAvatar } from "./user-avatar";

export function AuthorProfile({ id }: { id: number }) {
  const { data: user, isPending, error, refetch } = useUser(id);

  if (isPending) return <AuthorProfileSkeleton />;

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
    <div>
      <title>{`${user.username} · FastAPI Blog`}</title>
      <AuthorHeader user={user} />
      <Separator className="my-10" />
      <h2 className="mb-6 text-sm font-medium tracking-wide text-muted-foreground uppercase">
        Posts by {user.username}
      </h2>
      <AuthorPosts user={user} />
    </div>
  );
}

function AuthorHeader({ user }: { user: User }) {
  const { data: me } = useCurrentUser();
  const isSelf = me?.id === user.id;

  return (
    <header className="flex items-center gap-5">
      <UserAvatar user={user} className="size-20 text-2xl" />
      <div className="min-w-0">
        <h1 className="font-heading text-4xl font-semibold tracking-tight">
          {user.username}
        </h1>
        {isSelf && (
          <>
            <p className="mt-1 truncate text-muted-foreground">{me.email}</p>
            <div className="mt-3 -ml-2.5 flex items-center gap-1">
              <Button asChild variant="ghost" size="sm">
                <Link href="/profile/edit">
                  <PencilIcon />
                  Edit profile
                </Link>
              </Button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}

/** Loaded separately so the profile still renders if the posts call fails */
function AuthorPosts({ user }: { user: User }) {
  const { data: me } = useCurrentUser();
  const {
    data: posts,
    isPending,
    error,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useUserPosts(user.id);

  if (isPending) return <PostListSkeleton count={2} />;

  // A failed "load more" keeps the pages already shown
  if (error && !isFetchNextPageError) {
    return (
      <ErrorState
        title="Couldn't load posts"
        message={error.message}
        onRetry={() => refetch()}
      />
    );
  }

  if (posts.length === 0) {
    return (
      <EmptyState
        title="No posts yet"
        description={`${user.username} hasn't published anything.`}
        action={
          me?.id === user.id && (
            <Button asChild>
              <Link href="/posts/new">Write your first post</Link>
            </Button>
          )
        }
      />
    );
  }

  return (
    <div>
      <PostList posts={posts} showAuthor={false} />
      {hasNextPage && (
        <LoadMore
          onLoadMore={() => fetchNextPage()}
          isLoading={isFetchingNextPage}
          error={isFetchNextPageError ? error : null}
        />
      )}
    </div>
  );
}

function AuthorProfileSkeleton() {
  return (
    <div aria-busy>
      <div className="flex items-center gap-5">
        <Skeleton className="size-20 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-4 w-56" />
        </div>
      </div>
      <Separator className="my-10" />
      <PostListSkeleton count={2} />
    </div>
  );
}
