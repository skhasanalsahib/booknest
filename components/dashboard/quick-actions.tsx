import Link from "next/link";
import {
  ArrowUpRight,
  BookPlus,
  BookUp,
  RotateCcw,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/cn";

export function QuickActions() {
  const actions: Array<{
    href: string;
    label: string;
    description: string;
    icon: LucideIcon;
    tone: string;
  }> = [
    {
      href: "/issues?mode=issue",
      label: "Issue a book",
      description: "Start a 14-day loan",
      icon: BookUp,
      tone: "bg-primary-soft text-primary",
    },
    {
      href: "/issues?mode=return",
      label: "Return a book",
      description: "Close a loan and collect a fine",
      icon: RotateCcw,
      tone: "bg-warning-soft text-warning",
    },
    {
      href: "/books/new",
      label: "Add a book",
      description: "Grow the catalogue",
      icon: BookPlus,
      tone: "bg-success-soft text-success",
    },
    {
      href: "/members/new",
      label: "Add a member",
      description: "Register a borrower",
      icon: UserPlus,
      tone: "bg-surface-muted text-ink-soft",
    },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {actions.map((action) => {
        const Icon = action.icon;
        return (
          <Link
            key={action.href}
            href={action.href}
            className="group flex items-center gap-3 rounded-card border border-line bg-surface p-4 shadow-card transition hover:border-line-strong hover:shadow-lift motion-safe:hover:-translate-y-0.5"
          >
            <span
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-field",
                action.tone,
              )}
            >
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-ink">
                {action.label}
              </span>
              <span className="mt-0.5 block truncate text-xs text-muted">
                {action.description}
              </span>
            </span>
            <ArrowUpRight
              className="ml-auto size-4 shrink-0 text-muted transition group-hover:text-ink"
              aria-hidden="true"
            />
          </Link>
        );
      })}
    </div>
  );
}
