"use client";

import { MenuIcon } from "lucide-react";
import { Link } from "react-transition-progress/next";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuthDialog } from "@/features/auth/components/auth-dialog";
import { useCurrentUser } from "@/features/auth/hooks";

/** The header links that don't fit below `md`, plus sign in / sign up when signed out */
export function MobileNav() {
  const { data: user, isPending } = useCurrentUser();
  const openAuth = useAuthDialog();

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Menu"
          className="md:hidden"
        >
          <MenuIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem asChild>
          <Link href="/">Reviews</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/users">Authors</Link>
        </DropdownMenuItem>
        {!isPending && !user && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => openAuth("sign-in")}>
              Sign in
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => openAuth("sign-up")}>
              Sign up
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function MobileNavFallback() {
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Menu"
      disabled
      className="md:hidden"
    >
      <MenuIcon />
    </Button>
  );
}
