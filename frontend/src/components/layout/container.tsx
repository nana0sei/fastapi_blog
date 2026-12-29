import { cn } from "@/lib/utils";

const SIZES = {
  /** Forms and messages */
  narrow: "max-w-2xl",
  /** An article, whose hero is wider than its text */
  article: "max-w-4xl",
  /** Card grids and the site header */
  wide: "max-w-6xl",
};

export function Container({
  size = "narrow",
  className,
  ...props
}: React.ComponentProps<"div"> & { size?: keyof typeof SIZES }) {
  return (
    <div
      className={cn("mx-auto w-full px-6", SIZES[size], className)}
      {...props}
    />
  );
}
