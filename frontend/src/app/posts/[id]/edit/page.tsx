import { Suspense } from "react";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/layout/page-header";
import { PostEditor } from "@/features/posts/components/post-editor";
import { PostFormSkeleton } from "@/features/posts/components/post-form";
import { parseId } from "@/lib/utils";

export default function EditPostPage({ params }: PageProps<"/posts/[id]/edit">) {
  return (
    <>
      <PageHeader title="Edit story" />
      <Suspense fallback={<PostFormSkeleton />}>
        {params.then(({ id }) => {
          const postId = parseId(id);
          if (postId === null) notFound();
          return <PostEditor id={postId} />;
        })}
      </Suspense>
    </>
  );
}
