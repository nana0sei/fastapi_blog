import { cn } from "@/lib/utils";

/** Growth rings (a log, seen end-on) next to the name. Keep in step with `app/icon.svg` */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-2xl leading-none font-semibold tracking-tight text-foreground",
        className,
      )}
    >
      <svg
        viewBox="0 0 32 32"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        aria-hidden
        className="size-6 text-brand"
      >
        <circle cx="16" cy="16" r="14" />
        <circle cx="17.5" cy="17" r="8" />
        <circle cx="18.5" cy="18" r="2.5" fill="currentColor" stroke="none" />
      </svg>
      logs
    </span>
  );
}
