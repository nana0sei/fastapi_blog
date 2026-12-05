import { Suspense } from "react";
import { notFound } from "next/navigation";

import { PostListSkeleton } from "@/features/posts/components/post-list";
import { AuthorProfile } from "@/features/users/components/author-profile";
import { parseId } from "@/lib/utils";

export default function UserPage({ params }: PageProps<"/users/[id]">) {
  return (
    <Suspense fallback={<PostListSkeleton />}>
      {params.then(({ id }) => {
        const userId = parseId(id);
        if (userId === null) notFound();
        return <AuthorProfile id={userId} />;
      })}
    </Suspense>
  );
}
