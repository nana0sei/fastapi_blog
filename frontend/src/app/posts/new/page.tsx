import { Suspense } from "react";
import type { Metadata } from "next";

import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { PostForm, PostFormSkeleton } from "@/features/posts/components/post-form";

export const metadata: Metadata = { title: "Write" };

export default function NewPostPage() {
  return (
    <Container>
      <PageHeader title="Write a review" />
      <Suspense fallback={<PostFormSkeleton />}>
        <PostForm />
      </Suspense>
    </Container>
  );
}
