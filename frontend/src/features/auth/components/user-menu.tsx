"use client";

import { startTransition } from "react";
import { useRouter } from "next/navigation";
import { Link } from "react-transition-progress/next";
import { useProgress } from "react-transition-progress";
import { LogOutIcon, PencilIcon, UserIcon } from "lucide-react";
import { toast } from "sonner";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { UserAvatar } from "@/features/users/components/user-avatar";

import { useCurrentUser, useLogout } from "../hooks";
import { AuthButton } from "./auth-dialog";

/**
 * Header controls: sign in / sign up, or the signed-in user's menu. Below `md`
 * the signed-out links live in `MobileNav` instead.
 */
export function UserMenu() {
  const router = useRouter();
  const startProgress = useProgress();
  const { data: user, isPending } = useCurrentUser();
  const logout = useLogout();

  if (isPending) return <UserMenuSkeleton />;

  if (!user) {
    return (
      <>
        <AuthButton
          mode="sign-in"
          variant="ghost"
          className="hidden md:inline-flex"
        >
          Sign in
        </AuthButton>
        <AuthButton
          mode="sign-up"
          variant="outline"
          className="hidden md:inline-flex"
        >
          Sign up
        </AuthButton>
      </>
    );
  }

  function signOut() {
    logout.mutate(undefined, {
      onSuccess: () => {
        toast.success("Signed out");
        startTransition(() => {
          startProgress();
          router.push("/");
        });
      },
      onError: (error) => toast.error(error.message),
    });
  }

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        aria-label={`Your account (${user.username})`}
        className="mx-1 rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <UserAvatar user={user} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuLabel className="truncate">
          {user.username}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href={`/users/${user.id}`}>
            <UserIcon />
            Profile
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/profile/edit">
            <PencilIcon />
            Edit profile
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled={logout.isPending} onSelect={signOut}>
          <LogOutIcon />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function UserMenuSkeleton() {
  return <Skeleton aria-busy className="mx-1 size-8 rounded-full" />;
}
