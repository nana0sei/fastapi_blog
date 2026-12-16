"use client";

import { startTransition } from "react";
import { useRouter } from "next/navigation";
import { Link } from "react-transition-progress/next";
import { useProgress } from "react-transition-progress";
import { LogOutIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { UserAvatar } from "@/features/users/components/user-avatar";

import { useCurrentUser, useLogout } from "../hooks";

/** Header controls: sign in / sign up, or the signed-in user and sign out */
export function UserMenu() {
  const router = useRouter();
  const startProgress = useProgress();
  const { data: user, isPending } = useCurrentUser();
  const logout = useLogout();

  if (isPending) return <UserMenuSkeleton />;

  if (!user) {
    return (
      <>
        <Button variant="ghost" asChild>
          <Link href="/login">Sign in</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/users/new">Sign up</Link>
        </Button>
      </>
    );
  }

  return (
    <>
      <Link
        href={`/users/${user.id}`}
        aria-label={`Your profile (${user.username})`}
        className="mx-1 rounded-full focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <UserAvatar user={user} size="sm" />
      </Link>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Sign out"
        disabled={logout.isPending}
        onClick={() =>
          logout.mutate(undefined, {
            onSuccess: () => {
              toast.success("Signed out");
              startTransition(() => {
                startProgress();
                router.push("/");
              });
            },
            onError: (error) => toast.error(error.message),
          })
        }
      >
        <LogOutIcon />
      </Button>
    </>
  );
}

export function UserMenuSkeleton() {
  return <Skeleton aria-busy className="mx-1 h-8 w-20" />;
}
