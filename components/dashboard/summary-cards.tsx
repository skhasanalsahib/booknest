import { BookOpen, BookUp, Clock, Users, type LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/cn";
import type { DashboardCounts } from "@/lib/types";

const numberFormatter = new Intl.NumberFormat("en-US");

export function SummaryCards({ counts }: { counts: DashboardCounts }) {
  const cards: Array<{
    label: string;
    value: number;
    hint: string;
    icon: LucideIcon;
    tone: string;
    danger?: boolean;
  }> = [
    {
      label: "Total Books",
      value: counts.totalBooks,
      hint: "Copies in the collection",
      icon: BookOpen,
      tone: "bg-primary-soft text-primary",
    },
    {
      label: "Books Issued",
      value: counts.booksIssued,
      hint: "Active loans right now",
      icon: BookUp,
      tone: "bg-warning-soft text-warning",
    },
    {
      label: "Overdue Books",
      value: counts.overdueBooks,
      hint: "Past their due date",
      icon: Clock,
      tone: "bg-danger-soft text-danger",
      danger: true,
    },
    {
      label: "Total Members",
      value: counts.totalMembers,
      hint: "Registered members",
      icon: Users,
      tone: "bg-success-soft text-success",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Card key={card.label} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-muted">{card.label}</p>
                <p
                  className={cn(
                    "mt-2 text-3xl font-semibold tracking-tight tabular-nums",
                    card.danger && card.value > 0
                      ? "text-danger"
                      : "text-ink",
                  )}
                >
                  {numberFormatter.format(card.value)}
                </p>
              </div>
              <span
                className={cn(
                  "flex size-11 shrink-0 items-center justify-center rounded-field",
                  card.tone,
                )}
              >
                <Icon className="size-5" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 text-xs text-muted">{card.hint}</p>
          </Card>
        );
      })}
    </div>
  );
}
