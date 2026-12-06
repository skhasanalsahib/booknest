import Link from "next/link";
import { BookPlus, Library, UserPlus } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function GetStarted() {
  return (
    <Card className="p-6 sm:p-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <span
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary"
          aria-hidden="true"
        >
          <Library className="size-5" />
        </span>
        <div>
          <h2 className="text-base font-semibold text-ink">
            Set up your library
          </h2>
          <p className="mt-1 max-w-xl text-sm leading-6 text-muted">
            Add your first book and member to unlock live loans, overdue alerts,
            and collection health. For a quick demo, run{" "}
            <code
              translate="no"
              className="rounded bg-surface-muted px-1 py-0.5 text-xs text-ink"
            >
              supabase/seed.sql
            </code>
            .
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/books/new" className={buttonStyles()}>
              <BookPlus className="size-4" aria-hidden="true" />
              Add first book
            </Link>
            <Link
              href="/members/new"
              className={buttonStyles({ variant: "secondary" })}
            >
              <UserPlus className="size-4" aria-hidden="true" />
              Add first member
            </Link>
          </div>
        </div>
      </div>
    </Card>
  );
}
