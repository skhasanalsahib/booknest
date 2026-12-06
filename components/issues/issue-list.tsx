import Link from "next/link";
import type { ReactNode } from "react";
import { BookOpen, CalendarDays, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDate, formatMoney } from "@/lib/format";
import { getDueStatus } from "@/lib/issue-status";
import type { ActiveIssue } from "@/lib/types";
import { ReturnBookButton } from "./return-book-button";

export function IssueList({
  issues,
  title = "Active loans",
  description = "Sorted by due date. Return a book to restore its copy.",
  emptyTitle = "No active loans",
  emptyDescription = "Every issued book has been returned. Issue a book to start a new 14-day loan.",
  emptyAction,
  countNoun = "books out",
  countTone = "warning",
  returnTo = "issues",
}: {
  issues: ActiveIssue[];
  title?: string;
  description?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  countNoun?: string;
  countTone?: "warning" | "danger";
  returnTo?: "issues" | "overdue";
}) {
  if (issues.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={<BookOpen aria-hidden="true" />}
          title={emptyTitle}
          description={emptyDescription}
          action={
            emptyAction ?? (
              <Link href="/issues?mode=issue" className={buttonStyles()}>
                Issue a book
              </Link>
            )
          }
        />
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold text-ink">{title}</h2>
          <p className="mt-0.5 text-xs text-muted">{description}</p>
        </div>
        <Badge variant={countTone}>
          {issues.length} {countNoun}
        </Badge>
      </div>

      <ul className="divide-y divide-line">
        {issues.map((issue) => {
          const status = getDueStatus(issue.days_until_due);
          const bookTitle = issue.book?.title ?? "Book unavailable";
          const memberName = issue.member?.name ?? "Unknown member";

          return (
            <li
              key={issue.id}
              className="flex flex-col gap-4 px-5 py-4 xl:flex-row xl:items-center"
            >
              <div className="flex min-w-0 flex-1 items-start gap-3">
                <span
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary"
                  aria-hidden="true"
                >
                  <BookOpen className="size-5" />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-ink">{bookTitle}</p>
                    <Badge variant="warning">Issued</Badge>
                    <Badge variant={status.variant}>{status.label}</Badge>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-muted">
                    {issue.book?.author ?? "Unknown author"} · ISBN{" "}
                    {issue.book?.isbn ?? "—"}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                    <span className="inline-flex items-center gap-1">
                      <User className="size-3.5" aria-hidden="true" />
                      {memberName}
                      {issue.member ? (
                        <Badge variant="primary">
                          {issue.member.member_code}
                        </Badge>
                      ) : null}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="size-3.5" aria-hidden="true" />
                      Issued {formatDate(issue.issue_date)} · Due{" "}
                      {formatDate(issue.due_date)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-line pt-3 sm:justify-end xl:border-t-0 xl:pt-0">
                <div className="text-left sm:text-right">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                    Current fine
                  </p>
                  <p className="text-sm font-semibold text-ink">
                    {formatMoney(issue.current_fine)}
                  </p>
                </div>
                <ReturnBookButton
                  issueId={issue.id}
                  bookTitle={bookTitle}
                  memberName={memberName}
                  currentFine={issue.current_fine}
                  returnTo={returnTo}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
