import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BookCheck,
  BookUp,
  CalendarDays,
  CircleDollarSign,
  RotateCcw,
  Users,
} from "lucide-react";
import { IssueDeskSkeleton } from "@/components/issues/issue-desk-skeleton";
import { IssueForm } from "@/components/issues/issue-form";
import { IssueList } from "@/components/issues/issue-list";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { getIssueDesk } from "@/lib/data/issues";
import { formatDate, formatMoney } from "@/lib/format";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: "Issue/Return",
};

type IssuesSearchParams = {
  mode?: string | string[];
  issued?: string | string[];
  returned?: string | string[];
  due?: string | string[];
  fine?: string | string[];
};

function firstValue(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function isIsoDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

export default function IssuesPage({
  searchParams,
}: {
  searchParams: Promise<IssuesSearchParams>;
}) {
  return (
    <Suspense fallback={<IssueDeskSkeleton />}>
      <IssuesContent searchParams={searchParams} />
    </Suspense>
  );
}

async function IssuesContent({
  searchParams,
}: {
  searchParams: Promise<IssuesSearchParams>;
}) {
  const params = await searchParams;
  const mode = firstValue(params.mode) === "return" ? "return" : "issue";
  const desk = await getIssueDesk();

  const returned = firstValue(params.returned);
  const issued = firstValue(params.issued);
  const due = firstValue(params.due);
  const fineValue = Number(firstValue(params.fine));

  const flash = returned
    ? {
        tone: "success" as const,
        message:
          Number.isFinite(fineValue) && fineValue > 0
            ? `Book returned. Fine collected: ${formatMoney(fineValue)}.`
            : "Book returned on time. No fine.",
      }
    : issued
      ? {
          tone: "success" as const,
          message:
            isIsoDate(due) && formatDate(due) !== due
              ? `Book issued for 14 days. Due ${formatDate(due)}.`
              : "Book issued for 14 days.",
        }
      : null;

  const issueTabClass =
    "inline-flex h-9 items-center justify-center gap-2 rounded-[0.5rem] px-3 text-sm font-semibold transition-colors";
  const returnTabClass = cn(issueTabClass, "min-w-36");

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
            Circulation
          </p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-ink">
            Issue and return desk
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">
            Start a 14-day loan or return an active one. Copy counts and fines
            update in the same database transaction.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant="warning">
            <BookUp className="size-3.5" aria-hidden="true" />
            {desk.issues.length} active
          </Badge>
          <Badge variant={desk.overdueCount > 0 ? "danger" : "neutral"}>
            <AlertTriangle className="size-3.5" aria-hidden="true" />
            {desk.overdueCount} overdue
          </Badge>
          <Badge variant="success">
            <BookCheck className="size-3.5" aria-hidden="true" />
            {desk.books.length} titles ready
          </Badge>
          <Badge variant="primary">
            <Users className="size-3.5" aria-hidden="true" />
            {desk.eligibleMembers} members ready
          </Badge>
        </div>
      </section>

      {flash ? <Notice tone={flash.tone}>{flash.message}</Notice> : null}

      <nav
        aria-label="Circulation action"
        className="inline-flex rounded-field border border-line bg-surface p-1 shadow-card"
      >
        <Link
          href="/issues?mode=issue"
          aria-current={mode === "issue" ? "page" : undefined}
          className={cn(
            issueTabClass,
            mode === "issue"
              ? "bg-primary text-on-accent"
              : "text-ink-soft hover:bg-surface-muted hover:text-ink",
          )}
        >
          <BookUp className="size-4" aria-hidden="true" />
          Issue
        </Link>
        <Link
          href="/issues?mode=return"
          aria-current={mode === "return" ? "page" : undefined}
          className={cn(
            returnTabClass,
            mode === "return"
              ? "bg-primary text-on-accent"
              : "text-ink-soft hover:bg-surface-muted hover:text-ink",
          )}
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          Return
          <span
            className={cn(
              "rounded-full px-1.5 py-0.5 text-[11px] font-bold",
              mode === "return"
                ? "bg-on-accent/20 text-on-accent"
                : "bg-surface-muted text-muted",
            )}
          >
            {desk.issues.length}
          </span>
        </Link>
      </nav>

      {mode === "issue" ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.6fr)]">
          <Card className="p-6 sm:p-8">
            <div className="mb-5">
              <h2 className="text-base font-semibold text-ink">Issue a book</h2>
              <p className="mt-1 text-sm leading-6 text-muted">
                Choose an available title and a member with fewer than 3 active
                loans.
              </p>
            </div>
            <IssueForm books={desk.books} members={desk.members} />
          </Card>

          <div className="space-y-4">
            <Card className="p-5">
              <h3 className="text-sm font-semibold text-ink">Desk rules</h3>
              <ul className="mt-4 space-y-4 text-sm">
                <li className="flex gap-3">
                  <CalendarDays
                    className="mt-0.5 size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-medium text-ink">14-day loan</p>
                    <p className="mt-0.5 text-xs leading-5 text-muted">
                      Due date is set automatically from the issue date.
                    </p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <Users
                    className="mt-0.5 size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-medium text-ink">Maximum 3 loans</p>
                    <p className="mt-0.5 text-xs leading-5 text-muted">
                      Members at the limit are disabled in the picker.
                    </p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <CircleDollarSign
                    className="mt-0.5 size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-medium text-ink">Late fine</p>
                    <p className="mt-0.5 text-xs leading-5 text-muted">
                      5 Tk for every full day after the due date.
                    </p>
                  </div>
                </li>
              </ul>
            </Card>

            <Card className="bg-surface-muted p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
                Ready to issue
              </p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <p className="text-2xl font-semibold tracking-tight text-ink tabular-nums">
                    {desk.books.length}
                  </p>
                  <p className="mt-0.5 text-xs leading-5 text-muted">
                    titles with copies
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-semibold tracking-tight text-ink tabular-nums">
                    {desk.eligibleMembers}
                  </p>
                  <p className="mt-0.5 text-xs leading-5 text-muted">
                    eligible members
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <h2 className="text-base font-semibold text-ink">Return a book</h2>
            <p className="mt-1 text-sm leading-6 text-muted">
              Select an active loan. The fine is calculated from today&apos;s
              date and the copy is restored immediately.
            </p>
          </div>
          <IssueList issues={desk.issues} />
        </div>
      )}
    </div>
  );
}
