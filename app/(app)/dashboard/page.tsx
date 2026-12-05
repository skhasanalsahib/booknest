import type { Metadata } from "next";
import { Suspense } from "react";
import { Library } from "lucide-react";
import { SummaryCards } from "@/components/dashboard/summary-cards";
import { SummaryCardsSkeleton } from "@/components/dashboard/summary-cards-skeleton";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { getDashboardCounts } from "@/lib/data/dashboard";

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
          Live counts from the catalogue, active loans, overdue items, and member
          records.
        </p>
      </section>

      <Suspense fallback={<SummaryCardsSkeleton />}>
        <DashboardSummary />
      </Suspense>
    </div>
  );
}

async function DashboardSummary() {
  const counts = await getDashboardCounts();
  const isEmpty = counts.totalBooks === 0 && counts.totalMembers === 0;

  return (
    <div className="space-y-6">
      <SummaryCards counts={counts} />

      {isEmpty ? (
        <Card>
          <EmptyState
            icon={<Library aria-hidden="true" />}
            title="Library is empty"
            description="Run the seed file or add your first book and member in the next phase. Counts will appear here automatically."
          />
        </Card>
      ) : null}
    </div>
  );
}
