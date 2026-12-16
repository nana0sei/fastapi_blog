import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { UserForm } from "@/features/users/components/user-form";

export const metadata: Metadata = { title: "Create account" };

export default function NewUserPage() {
  return (
    <>
      <PageHeader
        title="Create account"
        description="Join the blog and start publishing posts."
      />
      <UserForm />
    </>
  );
}
