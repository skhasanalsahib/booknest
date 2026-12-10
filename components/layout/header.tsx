"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookPlus,
  BookUp,
  Menu,
  RotateCcw,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import { buttonStyles } from "@/components/ui/button";

type QuickAction = {
  href: string;
  label: string;
  icon: LucideIcon;
  variant: "primary" | "secondary";
};

const QUICK_ACTIONS: QuickAction[] = [
  {
    href: "/issues?mode=issue",
    label: "Issue Book",
    icon: BookUp,
    variant: "primary",
  },
  {
    href: "/issues?mode=return",
    label: "Return Book",
    icon: RotateCcw,
    variant: "secondary",
  },
  { href: "/books/new", label: "Add Book", icon: BookPlus, variant: "secondary" },
  {
    href: "/members/new",
    label: "Add Member",
    icon: UserPlus,
    variant: "secondary",
  },
];

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/books": "Books",
  "/members": "Members",
  "/issues": "Issue/Return",
  "/overdue": "Overdue",
};

function getPageTitle(pathname: string): string {
  const match = Object.keys(PAGE_TITLES)
    .filter((path) => pathname === path || pathname.startsWith(`${path}/`))
    .sort((a, b) => b.length - a.length)[0];

  return match ? PAGE_TITLES[match] : "BookNest";
}

export function Header({ onOpenMenu }: { onOpenMenu: () => void }) {
  const pathname = usePathname();
  const title = getPageTitle(pathname);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur">
      <div className="flex flex-wrap items-center gap-3 px-4 py-4 sm:px-6 lg:px-10">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open navigation"
          className="inline-flex size-10 items-center justify-center rounded-field border border-line bg-surface text-ink-soft transition-colors hover:bg-surface-muted hover:text-ink lg:hidden"
        >
          <Menu className="size-5" aria-hidden="true" />
        </button>

        <div className="min-w-0">
          <p translate="no" className="font-display text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">
            BookNest
          </p>
          <h1 className="truncate text-2xl font-semibold tracking-tight text-ink">
            {title}
          </h1>
        </div>

        <nav
          aria-label="Quick actions"
          className="ml-auto flex w-full items-center gap-2 overflow-x-auto pb-1 lg:w-auto lg:overflow-visible lg:pb-0"
        >
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.href}
                href={action.href}
                className={buttonStyles({
                  variant: action.variant,
                  size: "sm",
                  className: "shrink-0",
                })}
              >
                <Icon className="size-4" aria-hidden="true" />
                {action.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
