import { Suspense } from "react";
import { Link } from "react-transition-progress/next";
import { PenLineIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  UserMenu,
  UserMenuSkeleton,
} from "@/features/auth/components/user-menu";

import { Container } from "./container";
import { MobileNav, MobileNavFallback } from "./mobile-nav";
import { ThemeToggle } from "./theme-toggle";
import { Wordmark } from "./wordmark";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b bg-background/90 backdrop-blur">
      <Container
        size="wide"
        className="flex h-18 items-center justify-between gap-4"
      >
        <Link href="/" aria-label="Logs home">
          <Wordmark />
        </Link>

        <nav aria-label="Main" className="flex items-center gap-1.5">
          <Button variant="ghost" asChild className="hidden md:inline-flex">
            <Link href="/">Reviews</Link>
          </Button>
          <Button variant="ghost" asChild className="hidden md:inline-flex">
            <Link href="/users">Authors</Link>
          </Button>
          <Button asChild className="md:mx-1.5">
            <Link href="/posts/new">
              <PenLineIcon data-icon="inline-start" />
              <span>
                Write<span className="hidden sm:inline"> a review</span>
              </span>
            </Link>
          </Button>
          <Suspense fallback={<UserMenuSkeleton />}>
            <UserMenu />
          </Suspense>
          <ThemeToggle />
          <Suspense fallback={<MobileNavFallback />}>
            <MobileNav />
          </Suspense>
        </nav>
      </Container>
    </header>
  );
}
