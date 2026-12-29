import { Suspense } from "react";

import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { PostFeed } from "@/features/posts/components/post-feed";
import { PostListSkeleton } from "@/features/posts/components/post-list";

export default function HomePage() {
  return (
    <Container size="wide">
      <PageHeader
        title="Latest reviews"
        description="What people are reading, watching, playing and listening to."
      />
      <Suspense fallback={<PostListSkeleton />}>
        <PostFeed />
      </Suspense>
    </Container>
  );
}
