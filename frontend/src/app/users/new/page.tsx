import type { Metadata } from "next";

import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { UserForm } from "@/features/users/components/user-form";

export const metadata: Metadata = { title: "Create account" };

export default function NewUserPage() {
  return (
    <Container>
      <PageHeader
        title="Create account"
        description="Join Logs and start sharing your reviews."
      />
      <UserForm />
    </Container>
  );
}
