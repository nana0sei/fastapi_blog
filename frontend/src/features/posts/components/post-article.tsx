import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";

import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { AuthorByline } from "@/features/users/components/author-byline";
import type { Post } from "@/lib/entities/post";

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
        <div className="mt-6">
          <AuthorByline
            author={post.author}
            date={post.date_posted}
            size="default"
          />
        </div>
      </header>
      <Separator className="my-10" />
      {/* Content is plain text, so keep the author's line breaks */}
      <div className="font-serif text-xl leading-relaxed whitespace-pre-wrap">
        {post.content}
      </div>
    </article>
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
