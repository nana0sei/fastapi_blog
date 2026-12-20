"use client";

import { Loader2Icon } from "lucide-react";

import { Button } from "@/components/ui/button";

/**
 * "Load more" for an infinite query. Pass `error` only when the failed request
 * was the next page (`isFetchNextPageError`), so earlier pages stay on screen.
 */
export function LoadMore({
  onLoadMore,
  isLoading,
  error,
}: {
  onLoadMore: () => void;
  isLoading: boolean;
  error?: { message: string } | null;
}) {
  return (
    <div className="mt-4 flex flex-col items-center gap-2 border-t pt-8">
      {error && (
        <p className="text-sm text-destructive">
          Couldn&apos;t load more: {error.message}
        </p>
      )}
      <Button variant="outline" onClick={onLoadMore} disabled={isLoading}>
        {isLoading && <Loader2Icon className="animate-spin" />}
        {isLoading ? "Loading…" : error ? "Try again" : "Load more"}
      </Button>
    </div>
  );
}
