import { Suspense } from "react";
import { notFound } from "next/navigation";

import { Container } from "@/components/layout/container";
import {
  AuthorProfile,
  AuthorProfileSkeleton,
} from "@/features/users/components/author-profile";
import { parseId } from "@/lib/utils";

export default function UserPage({ params }: PageProps<"/users/[id]">) {
  return (
    <Container size="wide">
      <Suspense fallback={<AuthorProfileSkeleton />}>
        {params.then(({ id }) => {
          const userId = parseId(id);
          if (userId === null) notFound();
          return <AuthorProfile id={userId} />;
        })}
      </Suspense>
    </Container>
  );
}
