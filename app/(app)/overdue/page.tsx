import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { IssueList } from "@/components/issues/issue-list";
import { OverdueSkeleton } from "@/components/overdue/overdue-skeleton";
import { OverdueSummary } from "@/components/overdue/overdue-summary";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { getOverdueDesk } from "@/lib/data/issues";
import { formatMoney } from "@/lib/format";

export const metadata: Metadata = {
  title: "Overdue",
};

type OverdueSearchParams = {
  returned?: string | string[];
  fine?: string | string[];
};

function firstValue(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default function OverduePage({
  searchParams,
}: {
  searchParams: Promise<OverdueSearchParams>;
}) {
  return (
    <Suspense fallback={<OverdueSkeleton />}>
      <OverdueContent searchParams={searchParams} />
    </Suspense>
  );
}

async function OverdueContent({
  searchParams,
}: {
  searchParams: Promise<OverdueSearchParams>;
}) {
  const params = await searchParams;
  const desk = await getOverdueDesk();
  const returned = firstValue(params.returned);
  const fine = Number(firstValue(params.fine));

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
            Overdue
          </p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-ink">
            Overdue loans
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">
            Active loans past their due date, with days late, current fine, and
            an inline return action.
          </p>
        </div>
        {desk.issues.length === 0 ? (
          <Badge variant="success">
            <CheckCircle2 className="size-3.5" aria-hidden="true" />
            All clear
          </Badge>
        ) : (
          <Badge variant="danger">
            <AlertTriangle className="size-3.5" aria-hidden="true" />
            {desk.issues.length} overdue
          </Badge>
        )}
      </section>

      {returned ? (
        <Notice tone="success">
          {Number.isFinite(fine) && fine > 0
            ? `Book returned. Fine collected: ${formatMoney(fine)}.`
            : "Book returned. No fine."}
        </Notice>
      ) : null}

      <OverdueSummary
        count={desk.issues.length}
        totalFine={desk.totalFine}
        affectedMembers={desk.affectedMembers}
        oldestDaysLate={desk.oldestDaysLate}
      />

      <IssueList
        issues={desk.issues}
        title="Overdue loans"
        description="Most overdue first. Return a book to restore its copy and clear the fine."
        emptyTitle="Nothing overdue"
        emptyDescription="Every active loan is still within its due date. Keep it that way."
        emptyAction={
          <Link href="/issues?mode=return" className={buttonStyles()}>
            View active loans
          </Link>
        }
        countNoun={
          desk.issues.length === 1 ? "book overdue" : "books overdue"
        }
        countTone="danger"
        returnTo="overdue"
      />
    </div>
  );
}
