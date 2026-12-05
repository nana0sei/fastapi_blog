"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { ThemeProvider } from "next-themes";
import { ProgressBar, ProgressBarProvider } from "react-transition-progress";

import { Toaster } from "@/components/ui/sonner";
import { getQueryClient } from "@/lib/query-client";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <QueryClientProvider client={getQueryClient()}>
        <ProgressBarProvider>
          <ProgressBar className="fixed top-0 z-50 h-0.5 bg-brand shadow-lg shadow-brand/30" />
          {children}
        </ProgressBarProvider>
        <Toaster position="top-right" />
        {/* bottom-left is taken by the Next.js dev indicator */}
        <ReactQueryDevtools buttonPosition="bottom-right" />
      </QueryClientProvider>
    </ThemeProvider>
  );
}
