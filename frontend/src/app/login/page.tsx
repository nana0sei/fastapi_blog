import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { LoginForm } from "@/features/auth/components/login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <>
      <PageHeader title="Sign in" description="Welcome back to the blog." />
      <LoginForm />
    </>
  );
}
