"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertCircle,
  ArrowLeftRight,
  BookMarked,
  BookOpen,
  LayoutDashboard,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { LogoutButton } from "./logout-button";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  showOverdueCount?: boolean;
};

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/books", label: "Books", icon: BookOpen },
  { href: "/members", label: "Members", icon: Users },
  { href: "/issues", label: "Issue/Return", icon: ArrowLeftRight },
  {
    href: "/overdue",
    label: "Overdue",
    icon: AlertCircle,
    showOverdueCount: true,
  },
];

export function Sidebar({
  open,
  onClose,
  userEmail,
  overdueCount,
}: {
  open: boolean;
  onClose: () => void;
  userEmail: string;
  overdueCount: number;
}) {
  const pathname = usePathname();

  useEffect(() => {
    if (!open) {
      return;
    }

    const previousOverflow = document.body.style.overflow;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  return (
    <>
      {open ? (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-ink/30 backdrop-blur-sm lg:hidden"
        />
      ) : null}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col overscroll-contain border-r border-line bg-surface transition-transform duration-200 lg:visible lg:translate-x-0",
          open ? "visible translate-x-0" : "invisible -translate-x-full",
        )}
        aria-label="Sidebar"
      >
        <div className="flex items-center gap-3 border-b border-line p-4">
          <Link
            href="/dashboard"
            onClick={onClose}
            className="flex min-w-0 flex-1 items-center gap-3 rounded-field p-1"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-field bg-primary text-on-accent shadow-card">
              <BookMarked className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span translate="no" className="font-display block text-base font-semibold tracking-tight text-ink">
                BookNest
              </span>
              <span className="block truncate text-xs text-muted">
                Library manager
              </span>
            </span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="inline-flex size-9 items-center justify-center rounded-field text-ink-soft hover:bg-surface-muted lg:hidden"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Main navigation" className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-field px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary-soft text-primary-strong"
                    : "text-ink-soft hover:bg-surface-muted hover:text-ink",
                )}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
                {item.showOverdueCount ? (
                  <span
                    className={cn(
                      "ml-auto inline-flex min-w-6 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-bold",
                      overdueCount > 0
                        ? "bg-danger-soft text-danger"
                        : "bg-surface-muted text-muted",
                    )}
                    aria-label={`${overdueCount} overdue books`}
                  >
                    {overdueCount}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-line p-3">
          <div className="mb-2 px-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
              Signed in as
            </p>
            <p className="truncate text-sm font-medium text-ink" title={userEmail}>
              {userEmail || "Librarian"}
            </p>
          </div>
          <LogoutButton />
        </div>
      </aside>
    </>
  );
}
