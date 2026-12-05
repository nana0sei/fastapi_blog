import { Suspense } from "react";

import { PageHeader } from "@/components/layout/page-header";
import { PostFeed } from "@/features/posts/components/post-feed";
import { PostListSkeleton } from "@/features/posts/components/post-list";

export default function HomePage() {
  return (
    <>
      <PageHeader
        title="Latest stories"
        description="Fresh writing from the FastAPI Blog community."
      />
      <Suspense fallback={<PostListSkeleton />}>
        <PostFeed />
      </Suspense>
    </>
  );
}
