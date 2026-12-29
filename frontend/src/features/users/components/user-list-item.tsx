import { Link } from "react-transition-progress/next";

import { Skeleton } from "@/components/ui/skeleton";
import type { User } from "@/lib/entities/user";

import { UserAvatar } from "./user-avatar";

export const USER_GRID = "grid gap-4 sm:grid-cols-2 lg:grid-cols-3";

export function UserListItem({ user }: { user: User }) {
  return (
    <li className="min-w-0">
      <Link
        href={`/users/${user.id}`}
        className="flex items-center gap-4 rounded-xl border bg-card p-5 transition-colors outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <UserAvatar user={user} className="size-14 text-lg" />
        <p className="min-w-0 truncate font-heading text-xl font-semibold">
          {user.username}
        </p>
      </Link>
    </li>
  );
}

export function UserListSkeleton({ count = 6 }: { count?: number }) {
  return (
    <ul aria-busy className={USER_GRID}>
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="flex items-center gap-4 rounded-xl border p-5">
          <Skeleton className="size-14 rounded-full" />
          <Skeleton className="h-6 w-32" />
        </li>
      ))}
    </ul>
  );
}
