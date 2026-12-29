import type { Metadata } from "next";
import { Cabin } from "next/font/google";

import { Container } from "@/components/layout/container";
import { ScrollToTopButton } from "@/components/layout/scroll-to-top-button";
import { SiteHeader } from "@/components/layout/site-header";
import { Wordmark } from "@/components/layout/wordmark";

import { Providers } from "./providers";
import "@uiw/react-md-editor/markdown-editor.css";
import "@uiw/react-markdown-preview/markdown.css";
import "./globals.css";

const cabin = Cabin({
  variable: "--font-cabin",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: {
    template: "%s · Logs",
    default: "Logs",
  },
  description: "Reviews of books, movies, music, games and more.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // next-themes sets the class on <html> before hydration
      suppressHydrationWarning
      className={`${cabin.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Providers>
          <SiteHeader />
          {/* Each page picks its own width with <Container size> */}
          <main className="flex-1 py-12 md:py-20">{children}</main>
          <footer className="border-t py-10">
            <Container
              size="wide"
              className="flex flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground"
            >
              <Wordmark />
              <p>Books, movies, music, games and more.</p>
            </Container>
          </footer>
          <ScrollToTopButton />
        </Providers>
      </body>
    </html>
  );
}
