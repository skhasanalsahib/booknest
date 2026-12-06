import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ChevronLeft, UserX } from "lucide-react";
import { MemberForm } from "@/components/members/member-form";
import { MemberFormSkeleton } from "@/components/members/member-form-skeleton";
import { buttonStyles } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { getMemberById } from "@/lib/data/members";
import { isUuid } from "@/lib/validation";

export const metadata: Metadata = {
  title: "Edit Member",
};

type EditMemberParams = Promise<{ id: string }>;

export default function EditMemberPage({ params }: { params: EditMemberParams }) {
  return (
    <Suspense fallback={<MemberFormSkeleton />}>
      <EditMemberContent params={params} />
    </Suspense>
  );
}

async function EditMemberContent({ params }: { params: EditMemberParams }) {
  const { id } = await params;
  const member = isUuid(id) ? await getMemberById(id) : null;

  if (!member) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <Link
          href="/members"
          className={buttonStyles({
            variant: "ghost",
            size: "sm",
            className: "-ml-3",
          })}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          Back to members
        </Link>
        <Card>
          <EmptyState
            icon={<UserX aria-hidden="true" />}
            title="Member not found"
            description="This member may have been deleted, or the link is no longer valid."
            action={
              <Link href="/members" className={buttonStyles()}>
                View all members
              </Link>
            }
          />
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href="/members"
          className={buttonStyles({
            variant: "ghost",
            size: "sm",
            className: "-ml-3",
          })}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          Back to members
        </Link>
        <h2 className="mt-3 text-xl font-semibold tracking-tight text-ink">
          Edit member
        </h2>
        <p className="mt-1 text-sm leading-6 text-muted">
          Update the member code or contact details.
        </p>
      </div>

      <Card className="p-6 sm:p-8">
        <MemberForm mode="edit" member={member} />
      </Card>
    </div>
  );
}
