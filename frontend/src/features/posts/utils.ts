import type { Post } from "@/lib/entities/post";
import { parseApiDate } from "@/lib/utils";

/** The API returns posts in insertion order; the feed reads newest first */
export function sortNewestFirst(posts: Post[]) {
  return posts.toSorted(
    (a, b) =>
      parseApiDate(b.date_posted).getTime() -
      parseApiDate(a.date_posted).getTime(),
  );
}

/** Rough plain-text version of markdown content, for excerpts */
export function markdownToPlainText(markdown: string) {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+/gm, "")
    .replace(/[*_~`]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
