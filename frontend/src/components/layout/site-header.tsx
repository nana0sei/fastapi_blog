import { Suspense } from "react";
import { Link } from "react-transition-progress/next";
import { PenLineIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  UserMenu,
  UserMenuSkeleton,
} from "@/features/auth/components/user-menu";

import { Container } from "./container";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="font-heading text-xl font-semibold tracking-tight"
        >
          FastAPI Blog<span className="text-brand">.</span>
        </Link>

        <nav className="flex items-center gap-1 text-sm">
          <Button variant="ghost" asChild>
            <Link href="/">Home</Link>
          </Button>
          <Button variant="ghost" asChild>
            <Link href="/users">Authors</Link>
          </Button>
          <Button asChild className="ml-1">
            <Link href="/posts/new">
              <PenLineIcon data-icon="inline-start" />
              Write
            </Link>
          </Button>
          <Suspense fallback={<UserMenuSkeleton />}>
            <UserMenu />
          </Suspense>
          <ThemeToggle />
        </nav>
      </Container>
    </header>
  );
}
