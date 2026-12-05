import { Link } from "react-transition-progress/next";

import { Skeleton } from "@/components/ui/skeleton";
import { AuthorByline } from "@/features/users/components/author-byline";
import type { Post } from "@/lib/entities/post";
import { formatDate } from "@/lib/utils";

import { markdownToPlainText } from "../utils";

export function PostListItem({
  post,
  showAuthor = true,
}: {
  post: Post;
  showAuthor?: boolean;
}) {
  return (
    <article className="py-8 first:pt-0">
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
      <Link href={`/posts/${post.id}`} className="group mt-3 block">
        <h2 className="font-heading text-2xl leading-snug font-semibold tracking-tight text-balance group-hover:text-brand">
          {post.title}
        </h2>
        <p className="mt-2 line-clamp-3 leading-relaxed text-muted-foreground">
          {markdownToPlainText(post.content)}
        </p>
      </Link>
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
    <div className="divide-y">
      {posts.map((post) => (
        <PostListItem key={post.id} post={post} showAuthor={showAuthor} />
      ))}
    </div>
  );
}

export function PostListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div aria-busy className="divide-y">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="space-y-3 py-8 first:pt-0">
          <div className="flex items-center gap-2.5">
            <Skeleton className="size-6 rounded-full" />
            <Skeleton className="h-4 w-36" />
          </div>
          <Skeleton className="h-7 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
      ))}
    </div>
  );
}
