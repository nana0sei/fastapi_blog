import { Link } from "react-transition-progress/next";

import type { User } from "@/lib/entities/user";
import { formatDate } from "@/lib/utils";

import { UserAvatar } from "./user-avatar";

export function AuthorByline({
  author,
  date,
  size = "sm",
}: {
  author: User;
  date: string;
  size?: "sm" | "default";
}) {
  return (
    <div className="flex items-center gap-2.5 text-sm">
      <Link
        href={`/users/${author.id}`}
        className="flex items-center gap-2.5 font-medium hover:text-brand"
      >
        <UserAvatar user={author} size={size} />
        {author.username}
      </Link>
      <span aria-hidden className="text-muted-foreground">
        ·
      </span>
      <time dateTime={date} className="text-muted-foreground">
        {formatDate(date)}
      </time>
    </div>
  );
}
