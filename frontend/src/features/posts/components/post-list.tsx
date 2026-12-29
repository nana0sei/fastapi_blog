import { Link } from "react-transition-progress/next";

import { Skeleton } from "@/components/ui/skeleton";
import { AuthorByline } from "@/features/users/components/author-byline";
import type { Post } from "@/lib/entities/post";
import { formatDate } from "@/lib/utils";

import { markdownToPlainText } from "../utils";
import { LikeCount } from "./like-count";
import { PostCover } from "./post-cover";

const GRID = "grid gap-7 sm:grid-cols-2 lg:grid-cols-3";
const CARD = "flex min-w-0 flex-col overflow-hidden rounded-xl border bg-card";

export function PostCard({
  post,
  showAuthor = true,
}: {
  post: Post;
  showAuthor?: boolean;
}) {
  const href = `/posts/${post.id}`;

  return (
    <article className={CARD}>
      {/* Same destination as the title, so keep it out of the tab order */}
      <Link href={href} tabIndex={-1} aria-hidden>
        <PostCover post={post} />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <h2 className="font-heading text-xl leading-snug font-semibold text-balance wrap-anywhere">
          <Link
            href={href}
            className="line-clamp-3 rounded-sm outline-none hover:text-brand-strong focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {post.title}
          </Link>
        </h2>
        <p className="mt-2 mb-6 line-clamp-3 leading-relaxed wrap-anywhere text-muted-foreground">
          {markdownToPlainText(post.content)}
        </p>
        <div className="mt-auto flex items-center justify-between gap-3">
          {showAuthor ? (
            <AuthorByline author={post.author} date={post.date_posted} />
          ) : (
            <time
              dateTime={post.date_posted}
              className="text-sm text-muted-foreground"
            >
              {formatDate(post.date_posted)}
            </time>
          )}
          <LikeCount likes={post.likes} />
        </div>
      </div>
    </article>
  );
}

export function PostList({
  posts,
  showAuthor,
}: {
  posts: Post[];
  showAuthor?: boolean;
}) {
  return (
    <div className={GRID}>
      {posts.map((post) => (
        <PostCard key={post.id} post={post} showAuthor={showAuthor} />
      ))}
    </div>
  );
}

export function PostListSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div aria-busy className={GRID}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={CARD}>
          <Skeleton className="aspect-video rounded-none" />
          <div className="space-y-3 p-5">
            <Skeleton className="h-6 w-4/5" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
            <div className="flex items-center gap-2.5 pt-4">
              <Skeleton className="size-8 rounded-full" />
              <Skeleton className="h-4 w-36" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
