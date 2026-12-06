import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatMoney } from "@/lib/format";
import type { ActiveIssue } from "@/lib/types";

export function NeedsAttention({
  issues,
  totalOverdue,
}: {
  issues: ActiveIssue[];
  totalOverdue: number;
}) {
  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-ink">Needs attention</h2>
          <p className="mt-0.5 text-xs text-muted">
            Most overdue loans, oldest first
          </p>
        </div>
        <Badge variant={totalOverdue > 0 ? "danger" : "success"}>
          {totalOverdue > 0 ? `${totalOverdue} overdue` : "All clear"}
        </Badge>
      </div>

      {issues.length === 0 ? (
        <div className="mt-4 flex items-start gap-3 rounded-field bg-success-soft px-3 py-3 text-success">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p className="text-xs leading-5">
            No overdue loans. Every active loan is still within its due date.
          </p>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-line">
          {issues.map((issue) => {
            const daysLate = Math.abs(issue.days_until_due);

            return (
              <li key={issue.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                <span
                  className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-danger-soft text-danger"
                  aria-hidden="true"
                >
                  <AlertTriangle className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">
                    {issue.book?.title ?? "Book unavailable"}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted">
                    {issue.member?.name ?? "Unknown member"}
                    {issue.member ? ` · ${issue.member.member_code}` : ""}
                  </p>
                </div>
                <div className="shrink-0 text-right tabular-nums">
                  <p className="text-sm font-semibold text-danger">
                    {daysLate} {daysLate === 1 ? "day" : "days"} late
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    {formatMoney(issue.current_fine)}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Link
        href="/overdue"
        className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-strong"
      >
        View {totalOverdue > 3 ? "all overdue" : "overdue"}
        <ChevronRight className="size-3.5" aria-hidden="true" />
      </Link>
    </Card>
  );
}
