import { Suspense } from "react";
import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { PostForm, PostFormSkeleton } from "@/features/posts/components/post-form";

export const metadata: Metadata = { title: "Write" };

export default function NewPostPage({ searchParams }: PageProps<"/posts/new">) {
  return (
    <>
      <PageHeader title="Write a story" />
      <Suspense fallback={<PostFormSkeleton />}>
        {searchParams.then(({ author }) => (
          <PostForm
            defaultAuthorId={typeof author === "string" ? author : undefined}
          />
        ))}
      </Suspense>
    </>
  );
}
