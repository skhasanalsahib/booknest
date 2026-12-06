import Link from "next/link";
import { BookOpen, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/format";
import { getDueStatus } from "@/lib/issue-status";
import type { ActiveIssue } from "@/lib/types";

export function ActiveLoansPreview({ issues }: { issues: ActiveIssue[] }) {
  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold text-ink">Recent loans</h2>
          <p className="mt-0.5 text-xs text-muted">
            Latest 5 active loans across the library
          </p>
        </div>
        <Link
          href="/issues?mode=return"
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-strong"
        >
          Return desk
          <ChevronRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      {issues.length === 0 ? (
        <div className="flex items-start gap-3 px-5 py-6">
          <span
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary"
            aria-hidden="true"
          >
            <BookOpen className="size-4" />
          </span>
          <div>
            <p className="text-sm font-medium text-ink">No active loans</p>
            <p className="mt-0.5 text-xs leading-5 text-muted">
              Issue a book from the quick actions to see it here.
            </p>
          </div>
        </div>
      ) : (
        <ul className="divide-y divide-line">
          {issues.map((issue) => {
            const status = getDueStatus(issue.days_until_due);

            return (
              <li
                key={issue.id}
                className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary"
                    aria-hidden="true"
                  >
                    <BookOpen className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">
                      {issue.book?.title ?? "Book unavailable"}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-muted">
                      {issue.member?.name ?? "Unknown member"}
                      {issue.member ? ` · ${issue.member.member_code}` : ""} ·
                      Issued {formatDate(issue.issue_date)}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2 pl-12 sm:pl-0">
                  <span className="text-xs text-muted">
                    Due {formatDate(issue.due_date)}
                  </span>
                  <Badge variant={status.variant}>{status.label}</Badge>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
