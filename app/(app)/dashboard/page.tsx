import type { Metadata } from "next";
import { Suspense } from "react";
import { ActiveLoansPreview } from "@/components/dashboard/active-loans-preview";
import { CollectionHealth } from "@/components/dashboard/collection-health";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { GetStarted } from "@/components/dashboard/get-started";
import { NeedsAttention } from "@/components/dashboard/needs-attention";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { SummaryCards } from "@/components/dashboard/summary-cards";
import { getDashboardOverview } from "@/lib/data/dashboard";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <section>
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
          Library overview
        </p>
        <h2 className="mt-1 text-xl font-semibold tracking-tight text-ink">
          Today at a glance
        </h2>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">
          Live counts, urgent overdue items, recent activity, and collection
          health in one place.
        </p>
      </section>

      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardSummary />
      </Suspense>
    </div>
  );
}

async function DashboardSummary() {
  const overview = await getDashboardOverview();
  const isEmpty =
    overview.counts.totalBooks === 0 && overview.counts.totalMembers === 0;

  return (
    <div className="space-y-6">
      <SummaryCards counts={overview.counts} />

      {isEmpty ? (
        <>
          <GetStarted />
          <QuickActions />
        </>
      ) : (
        <>
          <QuickActions />

          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
            <NeedsAttention
              issues={overview.overdueIssues}
              totalOverdue={overview.counts.overdueBooks}
            />
            <CollectionHealth
              availableCopies={overview.availableCopies}
              issuedCopies={overview.issuedCopies}
              categories={overview.categories}
            />
          </div>

          <ActiveLoansPreview issues={overview.activeIssues} />
        </>
      )}
    </div>
  );
}
