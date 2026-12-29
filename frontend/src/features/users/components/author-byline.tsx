import { Link } from "react-transition-progress/next";

import type { User } from "@/lib/entities/user";
import { formatDate } from "@/lib/utils";

import { UserAvatar } from "./user-avatar";

export function AuthorByline({
  author,
  date,
}: {
  author: User;
  date: string;
}) {
  return (
    <div className="flex max-w-full min-w-0 items-center gap-3 text-sm">
      <Link
        href={`/users/${author.id}`}
        className="flex min-w-0 items-center gap-2.5 rounded-sm font-medium outline-none hover:text-brand-strong focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <UserAvatar user={author} />
        <span className="truncate">{author.username}</span>
      </Link>
      <time
        dateTime={date}
        className="shrink-0 border-l pl-3 text-muted-foreground"
      >
        {formatDate(date)}
      </time>
    </div>
  );
}
