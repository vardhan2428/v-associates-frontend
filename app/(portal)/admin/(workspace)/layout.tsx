import type { ReactNode } from "react";
import { Suspense } from "react";
import AdminLayout from "@/components/admin/admin-layout";
import ProtectedAdmin from "@/components/providers/protected-admin";

// Admin workspace routes are client-gated behind ProtectedAdmin until session
// verification completes, so children intentionally do not render immediately.
export const instant = false;

export default function WorkspaceLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <ProtectedAdmin>
      <Suspense
        fallback={
          <div className="min-h-screen bg-background" />
        }
      >
        <AdminLayout>{children}</AdminLayout>
      </Suspense>
    </ProtectedAdmin>
  );
}