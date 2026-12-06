import { CircleDollarSign, Clock, Users, type LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/format";

export function OverdueSummary({
  count,
  totalFine,
  affectedMembers,
  oldestDaysLate,
}: {
  count: number;
  totalFine: number;
  affectedMembers: number;
  oldestDaysLate: number;
}) {
  const cards: Array<{
    label: string;
    value: string | number;
    hint: string;
    icon: LucideIcon;
    tone: string;
    danger?: boolean;
  }> = [
    {
      label: "Overdue books",
      value: count,
      hint: "Active loans past their due date",
      icon: Clock,
      tone: "bg-danger-soft text-danger",
      danger: true,
    },
    {
      label: "Outstanding fines",
      value: formatMoney(totalFine),
      hint: "Current amount at 5 Tk per late day",
      icon: CircleDollarSign,
      tone: "bg-warning-soft text-warning",
    },
    {
      label: "Members affected",
      value: affectedMembers,
      hint:
        oldestDaysLate > 0
          ? `Oldest loan is ${oldestDaysLate} ${
              oldestDaysLate === 1 ? "day" : "days"
            } late`
          : "No overdue loans",
      icon: Users,
      tone: "bg-primary-soft text-primary",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Card key={card.label} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-muted">{card.label}</p>
                <p
                  className={cn(
                    "mt-2 text-3xl font-semibold tracking-tight",
                    card.danger ? "text-danger" : "text-ink",
                  )}
                >
                  {card.value}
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
            <p className="mt-3 text-xs leading-5 text-muted">{card.hint}</p>
          </Card>
        );
      })}
    </div>
  );
}
