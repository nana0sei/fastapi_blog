import { Suspense } from "react";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/layout/page-header";
import { UserEditor } from "@/features/users/components/user-editor";
import { UserFormSkeleton } from "@/features/users/components/user-form";
import { parseId } from "@/lib/utils";

export default function EditUserPage({ params }: PageProps<"/users/[id]/edit">) {
  return (
    <>
      <PageHeader title="Edit profile" />
      <Suspense fallback={<UserFormSkeleton />}>
        {params.then(({ id }) => {
          const userId = parseId(id);
          if (userId === null) notFound();
          return <UserEditor id={userId} />;
        })}
      </Suspense>
    </>
  );
}
