import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { MemberForm } from "@/components/members/member-form";
import { buttonStyles } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Add Member",
};

export default function NewMemberPage() {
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
          Add a member
        </h2>
        <p className="mt-1 text-sm leading-6 text-muted">
          Register a member with a unique code and contact details.
        </p>
      </div>

      <Card className="p-6 sm:p-8">
        <MemberForm mode="create" />
      </Card>
    </div>
  );
}
