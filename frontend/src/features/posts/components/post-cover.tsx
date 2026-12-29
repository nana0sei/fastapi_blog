"use client";

import { useState } from "react";

import type { Post } from "@/lib/entities/post";
import { cn } from "@/lib/utils";

import { firstMarkdownImage } from "../utils";

/** Palette pairs for designed covers; the same in light and dark mode */
const VARIANTS = [
  { cover: "bg-ocean text-white", rings: "text-sky" },
  { cover: "bg-sky text-ink", rings: "text-ocean" },
  { cover: "bg-cream text-ink", rings: "text-sky" },
];

/** Stable per post, and shifted each row so grid columns don't line up in one colour */
function variantFor(id: number) {
  return VARIANTS[(id + Math.floor(id / 3)) % VARIANTS.length];
}

/**
 * The picture on a review card: the first image in the markdown, or a cover
 * made from the title. Decorative, since the card shows the title as text.
 * When the API gets a cover image field, use it here.
 */
export function PostCover({
  post,
  className,
}: {
  post: Post;
  className?: string;
}) {
  const src = firstMarkdownImage(post.content)?.src;
  // Remember which URL failed, so an edited post gets another try
  const [failedSrc, setFailedSrc] = useState<string>();
  const { cover, rings } = variantFor(post.id);

  return (
    <div
      aria-hidden
      className={cn("relative aspect-video overflow-hidden bg-muted", className)}
    >
      {src && src !== failedSrc ? (
        // Any host is possible in markdown, so next/image can't be configured for it
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          loading="lazy"
          onError={() => setFailedSrc(src)}
          className="size-full object-cover"
        />
      ) : (
        <div className={cn("flex size-full items-end p-5", cover)}>
          <svg
            viewBox="0 0 200 200"
            fill="none"
            stroke="currentColor"
            strokeWidth="7"
            className={cn("absolute -top-[32%] -right-[10%] h-[85%]", rings)}
          >
            <circle cx="100" cy="100" r="94" />
            <circle cx="105" cy="103" r="70" />
            <circle cx="109" cy="107" r="46" />
            <circle cx="113" cy="110" r="22" />
          </svg>
          <p className="relative line-clamp-3 max-w-[85%] font-heading text-2xl leading-tight font-semibold wrap-anywhere">
            {post.title}
          </p>
        </div>
      )}
    </div>
  );
}
