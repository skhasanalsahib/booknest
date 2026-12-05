import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { AppShellSkeleton } from "@/components/layout/app-shell-skeleton";
import { getCurrentUser } from "@/lib/data/auth";
import { getOverdueCount } from "@/lib/data/dashboard";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<AppShellSkeleton />}>
      <AuthenticatedApp>{children}</AuthenticatedApp>
    </Suspense>
  );
}

async function AuthenticatedApp({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  const overdueCount = await getOverdueCount();

  return (
    <AppShell userEmail={user.email} overdueCount={overdueCount}>
      {children}
    </AppShell>
  );
}
