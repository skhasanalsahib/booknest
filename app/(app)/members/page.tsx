import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { SearchX, UserPlus, Users } from "lucide-react";
import { MemberList } from "@/components/members/member-list";
import { MemberListSkeleton } from "@/components/members/member-list-skeleton";
import { MemberSearch } from "@/components/members/member-search";
import { buttonStyles } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Notice } from "@/components/ui/notice";
import { getMembers } from "@/lib/data/members";

export const metadata: Metadata = {
  title: "Members",
};

type MembersSearchParams = {
  q?: string | string[];
  created?: string | string[];
  updated?: string | string[];
  deleted?: string | string[];
};

function firstValue(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default function MembersPage({
  searchParams,
}: {
  searchParams: Promise<MembersSearchParams>;
}) {
  return (
    <Suspense fallback={<MemberListSkeleton />}>
      <MembersContent searchParams={searchParams} />
    </Suspense>
  );
}

async function MembersContent({
  searchParams,
}: {
  searchParams: Promise<MembersSearchParams>;
}) {
  const params = await searchParams;
  const query = firstValue(params.q).trim().slice(0, 100);
  const members = await getMembers(query);

  const flash = firstValue(params.created)
    ? {
        tone: "success" as const,
        message: "Member added to the directory.",
      }
    : firstValue(params.updated)
      ? {
          tone: "success" as const,
          message: "Member details updated.",
        }
      : firstValue(params.deleted)
        ? {
            tone: "success" as const,
            message: "Member deleted from the directory.",
          }
        : null;

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
            Membership
          </p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-ink">
            {query ? "Search results" : "Member directory"}
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">
            {members.length} {members.length === 1 ? "member" : "members"}
            {query ? ` matching “${query}”.` : " registered."}
          </p>
        </div>
        <Link href="/members/new" className={buttonStyles({ size: "md" })}>
          <UserPlus className="size-4" aria-hidden="true" />
          Add Member
        </Link>
      </section>

      <MemberSearch query={query} />

      {flash ? <Notice tone={flash.tone}>{flash.message}</Notice> : null}

      {members.length === 0 ? (
        <Card>
          {query ? (
            <EmptyState
              icon={<SearchX aria-hidden="true" />}
              title="No members match your search"
              description={`Nothing found for “${query}”. Try a different name, member code, email, or phone.`}
              action={
                <Link
                  href="/members"
                  className={buttonStyles({ variant: "secondary" })}
                >
                  Clear search
                </Link>
              }
            />
          ) : (
            <EmptyState
              icon={<Users aria-hidden="true" />}
              title="No members yet"
              description="Register your first member to start the directory. Member codes are unique in the database."
              action={
                <Link href="/members/new" className={buttonStyles()}>
                  <UserPlus className="size-4" aria-hidden="true" />
                  Add Member
                </Link>
              }
            />
          )}
        </Card>
      ) : (
        <MemberList members={members} />
      )}
    </div>
  );
}
