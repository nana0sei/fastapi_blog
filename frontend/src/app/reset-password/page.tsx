import { Suspense } from "react";
import type { Metadata } from "next";

import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import {
  ResetPasswordForm,
  ResetPasswordFormSkeleton,
} from "@/features/auth/components/reset-password-form";

export const metadata: Metadata = { title: "Reset password" };

/** The backend's reset email links here as `/reset-password?token=…` */
export default function ResetPasswordPage({
  searchParams,
}: PageProps<"/reset-password">) {
  return (
    <Container>
      <PageHeader
        title="Reset password"
        description="Choose a new password for your account."
      />
      {/* searchParams is request data, so the form streams in behind a boundary */}
      <Suspense fallback={<ResetPasswordFormSkeleton />}>
        {searchParams.then(({ token }) => (
          <ResetPasswordForm
            token={typeof token === "string" ? token : undefined}
          />
        ))}
      </Suspense>
    </Container>
  );
}
