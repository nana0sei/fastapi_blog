"use client";

import { Link } from "react-transition-progress/next";

import { EmptyState } from "@/components/layout/empty-state";
import { ErrorState } from "@/components/layout/error-state";
import { Button } from "@/components/ui/button";

import { usePost } from "../hooks";
import { PostArticle, PostArticleSkeleton } from "./post-article";

export function PostDetail({ id }: { id: number }) {
  const { data: post, isPending, error, refetch } = usePost(id);

  if (isPending) return <PostArticleSkeleton />;

  if (error?.status === 404) {
    return (
      <EmptyState
        title="Review not found"
        description="It may have been removed, or the link is wrong."
        action={
          <Button asChild variant="outline">
            <Link href="/">Back to all reviews</Link>
          </Button>
        }
      />
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Couldn't load this review"
        message={error.message}
        onRetry={() => refetch()}
      />
    );
  }

  return <PostArticle post={post} />;
}
