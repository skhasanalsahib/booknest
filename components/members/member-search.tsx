import Link from "next/link";
import { Search } from "lucide-react";
import { Button, buttonStyles } from "@/components/ui/button";

export function MemberSearch({ query }: { query?: string }) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <form
        action="/members"
        method="get"
        role="search"
        className="flex flex-1 gap-2"
      >
        <div className="relative flex-1">
          <label htmlFor="member-search" className="sr-only">
            Search members
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            id="member-search"
            name="q"
            type="search"
            defaultValue={query}
            placeholder="Search name, member code, email, or phone…"
            maxLength={100}
            autoComplete="off"
            spellCheck={false}
            className="h-10 w-full rounded-field border border-line bg-surface pr-3 pl-9 text-sm text-ink placeholder:text-muted transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
        </div>
        <Button type="submit" variant="secondary">
          Search
        </Button>
      </form>
      {query ? (
        <Link
          href="/members"
          className={buttonStyles({ variant: "ghost", size: "md" })}
        >
          Clear
        </Link>
      ) : null}
    </div>
  );
}
