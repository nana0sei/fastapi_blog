"use client";

import { Link } from "react-transition-progress/next";
import { ArrowLeftIcon, PencilIcon } from "lucide-react";

import { MarkdownContent } from "@/components/markdown/markdown-content";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser } from "@/features/auth/hooks";
import { AuthorByline } from "@/features/users/components/author-byline";
import type { Post } from "@/lib/entities/post";

import { DeletePostButton } from "./delete-post-button";

export function BackToPosts() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
    >
      <ArrowLeftIcon className="size-4" />
      All posts
    </Link>
  );
}

export function PostArticle({ post }: { post: Post }) {
  return (
    <article>
      {/* React hoists this into <head>; data loads client-side so metadata can't */}
      <title>{`${post.title} · FastAPI Blog`}</title>
      <BackToPosts />
      <header className="mt-8">
        <h1 className="font-heading text-4xl leading-tight font-semibold tracking-tight text-balance md:text-5xl">
          {post.title}
        </h1>
        <div className="mt-6 flex items-center justify-between gap-4">
          <AuthorByline
            author={post.author}
            date={post.date_posted}
            size="default"
          />
          <OwnerActions post={post} />
        </div>
      </header>
      <Separator className="my-10" />
      <MarkdownContent source={post.content} />
    </article>
  );
}

/** Edit and delete, shown only to the post's author */
function OwnerActions({ post }: { post: Post }) {
  const { data: me } = useCurrentUser();
  if (me?.id !== post.user_id) return null;

  return (
    <div className="flex items-center gap-1">
      <Button asChild variant="ghost" size="sm">
        <Link href={`/posts/${post.id}/edit`}>
          <PencilIcon />
          Edit
        </Link>
      </Button>
      <DeletePostButton post={post} />
    </div>
  );
}

export function PostArticleSkeleton() {
  return (
    <div aria-busy>
      <Skeleton className="h-5 w-24" />
      <Skeleton className="mt-8 h-12 w-4/5" />
      <div className="mt-6 flex items-center gap-2.5">
        <Skeleton className="size-8 rounded-full" />
        <Skeleton className="h-4 w-40" />
      </div>
      <Separator className="my-10" />
      <div className="space-y-3">
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-2/3" />
      </div>
    </div>
  );
}
