"use client";

import { Link } from "react-transition-progress/next";

import { EmptyState } from "@/components/layout/empty-state";
import { ErrorState } from "@/components/layout/error-state";
import { LoadMore } from "@/components/layout/load-more";
import { Button } from "@/components/ui/button";

import { usePosts } from "../hooks";
import { PostList, PostListSkeleton } from "./post-list";

export function PostFeed() {
  const {
    data: posts,
    isPending,
    error,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = usePosts();

  if (isPending) return <PostListSkeleton />;

  // A failed "load more" keeps the pages already shown; only a failed first load replaces them
  if (error && !isFetchNextPageError) {
    return (
      <ErrorState
        title="Couldn't load reviews"
        message={error.message}
        onRetry={() => refetch()}
      />
    );
  }

  if (posts.length === 0) {
    return (
      <EmptyState
        title="Nothing here yet"
        description="Be the first to share a review."
        action={
          <Button asChild>
            <Link href="/posts/new">Write a review</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div>
      <PostList posts={posts} />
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
