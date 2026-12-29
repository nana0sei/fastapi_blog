import { HeartIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/** Read-only number of likes on a post */
export function LikeCount({
  likes,
  className,
}: {
  likes: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground tabular-nums",
        className,
      )}
    >
      <HeartIcon aria-hidden className="size-4" />
      {likes.toLocaleString("en-US")}
      <span className="sr-only">{likes === 1 ? "like" : "likes"}</span>
    </span>
  );
}
