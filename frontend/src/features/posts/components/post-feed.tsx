"use client";

import { Link } from "react-transition-progress/next";

import { EmptyState } from "@/components/layout/empty-state";
import { ErrorState } from "@/components/layout/error-state";
import { Button } from "@/components/ui/button";

import { usePosts } from "../hooks";
import { PostList, PostListSkeleton } from "./post-list";

export function PostFeed() {
  const { data: posts, isPending, error, refetch } = usePosts();

  if (isPending) return <PostListSkeleton />;

  if (error) {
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
        title="Nothing here yet"
        description="Be the first to publish something."
        action={
          <Button asChild>
            <Link href="/posts/new">Write a post</Link>
          </Button>
        }
      />
    );
  }

  return <PostList posts={posts} />;
}
