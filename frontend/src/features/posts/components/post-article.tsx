"use client";

import { useState } from "react";
import { Link } from "react-transition-progress/next";
import { ArrowLeftIcon, PencilIcon } from "lucide-react";

import { MarkdownContent } from "@/components/markdown/markdown-content";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser } from "@/features/auth/hooks";
import { AuthorByline } from "@/features/users/components/author-byline";
import type { Post } from "@/lib/entities/post";

import { readingMinutes, splitLeadImage, type MarkdownImage } from "../utils";
import { DeletePostButton } from "./delete-post-button";
import { LikeCount } from "./like-count";

export function BackToPosts() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
    >
      <ArrowLeftIcon className="size-4" />
      All reviews
    </Link>
  );
}

export function PostArticle({ post }: { post: Post }) {
  const { image, body } = splitLeadImage(post.content);

  return (
    <article>
      {/* React hoists this into <head>; data loads client-side so metadata can't */}
      <title>{`${post.title} · Logs`}</title>
      <BackToPosts />
      <header className="mx-auto mt-10 flex max-w-2xl flex-col items-center text-center">
        <h1 className="font-heading text-4xl leading-tight font-medium tracking-tight text-balance wrap-anywhere md:text-5xl">
          {post.title}
        </h1>
        <div className="mt-6 flex max-w-full flex-wrap items-center justify-center gap-x-3 gap-y-2">
          <AuthorByline author={post.author} date={post.date_posted} />
          <span className="border-l pl-3 text-sm text-muted-foreground">
            {readingMinutes(post.content)} min read
          </span>
          <LikeCount likes={post.likes} className="border-l pl-3" />
        </div>
        <OwnerActions post={post} />
      </header>
      {image && <Hero key={image.src} image={image} />}
      <MarkdownContent source={body} className="mx-auto mt-12 max-w-2xl" />
    </article>
  );
}

/** The image that opens the post; dropped if it doesn't load */
function Hero({ image }: { image: MarkdownImage }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  return (
    // Any host is possible in markdown, so next/image can't be configured for it
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={image.src}
      alt={image.alt}
      onError={() => setFailed(true)}
      className="mx-auto mt-12 max-h-[36rem] rounded-xl bg-muted object-contain"
    />
  );
}

/** Edit and delete, shown only to the post's author */
function OwnerActions({ post }: { post: Post }) {
  const { data: me } = useCurrentUser();
  if (me?.id !== post.user_id) return null;

  return (
    <div className="mt-4 flex items-center gap-1">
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
      <div className="mt-10 flex flex-col items-center">
        <Skeleton className="h-12 w-full max-w-lg" />
        <div className="mt-6 flex items-center gap-2.5">
          <Skeleton className="size-8 rounded-full" />
          <Skeleton className="h-4 w-48" />
        </div>
      </div>
      <div className="mx-auto mt-12 max-w-2xl space-y-3">
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-2/3" />
      </div>
    </div>
  );
}
