"use client";

import { Link } from "react-transition-progress/next";

import { EmptyState } from "@/components/layout/empty-state";
import { ErrorState } from "@/components/layout/error-state";
import { Button } from "@/components/ui/button";

import { usePost } from "../hooks";
import { PostForm, PostFormSkeleton } from "./post-form";

/** Loads a post and renders the form pre-filled for a full replace (PUT) */
export function PostEditor({ id }: { id: number }) {
  const { data: post, isPending, error, refetch } = usePost(id);

  if (isPending) return <PostFormSkeleton />;

  if (error?.status === 404) {
    return (
      <EmptyState
        title="Post not found"
        description="It may have been removed, or the link is wrong."
        action={
          <Button asChild variant="outline">
            <Link href="/">Back to all posts</Link>
          </Button>
        }
      />
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Couldn't load this post"
        message={error.message}
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <>
      <title>{`Edit “${post.title}” · FastAPI Blog`}</title>
      <PostForm post={post} />
    </>
  );
}
