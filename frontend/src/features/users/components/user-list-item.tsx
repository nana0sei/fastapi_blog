import { Link } from "react-transition-progress/next";
import { ChevronRightIcon } from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import type { User } from "@/lib/entities/user";

import { UserAvatar } from "./user-avatar";

export function UserListItem({ user }: { user: User }) {
  return (
    <li>
      <Link
        href={`/users/${user.id}`}
        className="group flex items-center gap-4 py-5"
      >
        <UserAvatar user={user} size="lg" />
        <div className="min-w-0 flex-1">
          <p className="font-heading text-xl font-semibold group-hover:text-brand">
            {user.username}
          </p>
          <p className="truncate text-sm text-muted-foreground">{user.email}</p>
        </div>
        <ChevronRightIcon className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
      </Link>
    </li>
  );
}

export function UserListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <ul aria-busy className="divide-y">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="flex items-center gap-4 py-5">
          <Skeleton className="size-10 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-48" />
          </div>
        </li>
      ))}
    </ul>
  );
}
