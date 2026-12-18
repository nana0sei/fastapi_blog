import { Suspense } from "react";
import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import {
  ProfileEditor,
  ProfileEditorSkeleton,
} from "@/features/users/components/profile-editor";

export const metadata: Metadata = { title: "Edit profile" };

export default function EditProfilePage() {
  return (
    <>
      <PageHeader
        title="Edit profile"
        description="Update how you appear on the blog."
      />
      <Suspense fallback={<ProfileEditorSkeleton />}>
        <ProfileEditor />
      </Suspense>
    </>
  );
}
