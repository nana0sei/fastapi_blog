import { Suspense } from "react";
import type { Metadata } from "next";

import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { LoginForm } from "@/features/auth/components/login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <Container>
      <PageHeader title="Sign in" description="Welcome back to Logs." />
      {/* searchParams is request data, so the form streams in behind a boundary */}
      <Suspense fallback={<LoginForm />}>
        {searchParams.then(({ next }) => (
          <LoginForm next={typeof next === "string" ? next : undefined} />
        ))}
      </Suspense>
    </Container>
  );
}
