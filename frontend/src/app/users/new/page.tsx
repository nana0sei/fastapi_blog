import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { UserForm } from "@/features/users/components/user-form";

export const metadata: Metadata = { title: "New author" };

export default function NewUserPage() {
  return (
    <>
      <PageHeader
        title="New author"
        description="Authors can publish posts on the blog."
      />
      <UserForm />
    </>
  );
}
