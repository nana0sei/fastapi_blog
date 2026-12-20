import type { Metadata } from "next";
import { Inter, Newsreader } from "next/font/google";

import { Container } from "@/components/layout/container";
import { ScrollToTopButton } from "@/components/layout/scroll-to-top-button";
import { SiteHeader } from "@/components/layout/site-header";

import { Providers } from "./providers";
import "@uiw/react-md-editor/markdown-editor.css";
import "@uiw/react-markdown-preview/markdown.css";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: {
    template: "%s · FastAPI Blog",
    default: "FastAPI Blog",
  },
  description: "Stories and notes from the FastAPI Blog community.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // next-themes sets the class on <html> before hydration
      suppressHydrationWarning
      className={`${inter.variable} ${newsreader.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Providers>
          <SiteHeader />
          <main className="flex-1">
            <Container className="py-12 md:py-16">{children}</Container>
          </main>
          <footer className="border-t py-8 text-center text-sm text-muted-foreground">
            Built with Next.js and FastAPI
          </footer>
          <ScrollToTopButton />
        </Providers>
      </body>
    </html>
  );
}
