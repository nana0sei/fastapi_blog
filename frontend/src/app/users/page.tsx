import { Suspense } from "react";
import type { Metadata } from "next";
import { Link } from "react-transition-progress/next";
import { PlusIcon } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { AuthorList } from "@/features/users/components/author-list";
import { UserListSkeleton } from "@/features/users/components/user-list-item";

export const metadata: Metadata = { title: "Authors" };

export default function UsersPage() {
  return (
    <>
      <PageHeader
        title="Authors"
        description="The people writing on FastAPI Blog."
        action={
          <Button variant="outline" asChild>
            <Link href="/users/new">
              <PlusIcon data-icon="inline-start" />
              New author
            </Link>
          </Button>
        }
      />
      <Suspense fallback={<UserListSkeleton />}>
        <AuthorList />
      </Suspense>
    </>
  );
}
