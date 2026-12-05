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
