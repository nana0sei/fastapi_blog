import { Suspense } from "react";
import { notFound } from "next/navigation";

import { PostArticleSkeleton } from "@/features/posts/components/post-article";
import { PostDetail } from "@/features/posts/components/post-detail";
import { parseId } from "@/lib/utils";

export default function PostPage({ params }: PageProps<"/posts/[id]">) {
  return (
    <Suspense fallback={<PostArticleSkeleton />}>
      {params.then(({ id }) => {
        const postId = parseId(id);
        if (postId === null) notFound();
        return <PostDetail id={postId} />;
      })}
    </Suspense>
  );
}
