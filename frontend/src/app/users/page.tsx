import { Suspense } from "react";
import type { Metadata } from "next";
import { PlusIcon } from "lucide-react";

import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { AuthButton } from "@/features/auth/components/auth-dialog";
import { AuthorList } from "@/features/users/components/author-list";
import { UserListSkeleton } from "@/features/users/components/user-list-item";

export const metadata: Metadata = { title: "Authors" };

export default function UsersPage() {
  return (
    <Container size="wide">
      <PageHeader
        title="Authors"
        description="The people writing reviews on Logs."
        action={
          <AuthButton mode="sign-up" variant="outline">
            <PlusIcon data-icon="inline-start" />
            New author
          </AuthButton>
        }
      />
      <Suspense fallback={<UserListSkeleton />}>
        <AuthorList />
      </Suspense>
    </Container>
  );
}
