import { Link } from "react-transition-progress/next";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Numbered pages for a skip/limit list. Every link changes only `skip`
 * (through `hrefForSkip`); `limit` is fixed by the caller.
 */
export function Pagination({
  skip,
  limit,
  total,
  hrefForSkip,
  className,
}: {
  skip: number;
  limit: number;
  total: number;
  hrefForSkip: (skip: number) => string;
  className?: string;
}) {
  const pageCount = Math.ceil(total / limit);
  if (pageCount <= 1) return null;

  const current = Math.floor(skip / limit) + 1;
  const toSkip = (page: number) => (page - 1) * limit;

  return (
    <nav
      aria-label="Pagination"
      className={cn("flex items-center justify-center gap-1", className)}
    >
      <PageButton
        href={current > 1 ? hrefForSkip(toSkip(current - 1)) : undefined}
        label="Previous page"
      >
        <ChevronLeftIcon />
        <span className="hidden sm:inline">Previous</span>
      </PageButton>

      {pageWindow(current, pageCount).map((page, i) =>
        page === null ? (
          <span
            key={`gap-${i}`}
            aria-hidden
            className="px-1 text-muted-foreground"
          >
            …
          </span>
        ) : (
          <Button
            key={page}
            asChild
            size="icon"
            variant={page === current ? "outline" : "ghost"}
          >
            <Link
              href={hrefForSkip(toSkip(page))}
              scroll={false}
              aria-current={page === current ? "page" : undefined}
              aria-label={`Page ${page}`}
            >
              {page}
            </Link>
          </Button>
        ),
      )}

      <PageButton
        href={
          current < pageCount ? hrefForSkip(toSkip(current + 1)) : undefined
        }
        label="Next page"
      >
        <span className="hidden sm:inline">Next</span>
        <ChevronRightIcon />
      </PageButton>
    </nav>
  );
}

function PageButton({
  href,
  label,
  children,
}: {
  href: string | undefined;
  label: string;
  children: React.ReactNode;
}) {
  if (!href) {
    return (
      <Button variant="ghost" disabled aria-label={label}>
        {children}
      </Button>
    );
  }
  return (
    <Button asChild variant="ghost">
      <Link href={href} scroll={false} aria-label={label}>
        {children}
      </Link>
    </Button>
  );
}

/** First, last, and the pages around `current`; `null` marks a gap */
function pageWindow(current: number, pageCount: number) {
  const pages: (number | null)[] = [];
  for (let page = 1; page <= pageCount; page++) {
    const nearCurrent = Math.abs(page - current) <= 1;
    if (page === 1 || page === pageCount || nearCurrent) {
      pages.push(page);
    } else if (pages.at(-1) !== null) {
      pages.push(null);
    }
  }
  return pages;
}
