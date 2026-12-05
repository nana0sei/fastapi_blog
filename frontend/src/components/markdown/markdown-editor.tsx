"use client";

import dynamic from "next/dynamic";
import { useTheme } from "next-themes";

import { Skeleton } from "@/components/ui/skeleton";

// The editor touches `window` on import, so keep it out of the server render
const MDEditor = dynamic(() => import("@uiw/react-md-editor"), {
  ssr: false,
  loading: () => <Skeleton className="h-96 w-full" />,
});

export function MarkdownEditor({
  id,
  value,
  onChange,
  onBlur,
  placeholder,
  invalid,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  invalid?: boolean;
}) {
  const { resolvedTheme } = useTheme();

  return (
    <div
      data-color-mode={resolvedTheme === "dark" ? "dark" : "light"}
      className="markdown-editor"
    >
      <MDEditor
        value={value}
        onChange={(next) => onChange(next ?? "")}
        height={400}
        preview="edit"
        visibleDragbar={false}
        textareaProps={{
          id,
          placeholder,
          onBlur,
          "aria-invalid": invalid,
        }}
      />
    </div>
  );
}
