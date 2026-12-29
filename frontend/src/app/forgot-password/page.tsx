import type { Metadata } from "next";

import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form";

export const metadata: Metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return (
    <Container>
      <PageHeader
        title="Forgot password"
        description="Enter your email and we'll send you a link to reset it."
      />
      <ForgotPasswordForm />
    </Container>
  );
}
