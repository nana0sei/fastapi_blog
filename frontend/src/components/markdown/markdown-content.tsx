"use client";

import MarkdownPreview from "@uiw/react-markdown-preview";
import { useTheme } from "next-themes";

import { cn } from "@/lib/utils";

export function MarkdownContent({
  source,
  className,
}: {
  source: string;
  className?: string;
}) {
  const { resolvedTheme } = useTheme();

  return (
    <MarkdownPreview
      source={source}
      className={cn("markdown-content", className)}
      wrapperElement={{
        "data-color-mode": resolvedTheme === "dark" ? "dark" : "light",
      }}
    />
  );
}
