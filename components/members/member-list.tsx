import Link from "next/link";
import { Mail, Pencil, Phone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { MemberRow } from "@/lib/types";
import { DeleteMemberButton } from "./delete-member-button";

function initial(name: string): string {
  return name.trim().charAt(0).toUpperCase() || "?";
}

export function MemberList({ members }: { members: MemberRow[] }) {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <h2 className="text-sm font-semibold text-ink">Directory</h2>
        <Badge variant="neutral">
          {members.length} {members.length === 1 ? "member" : "members"}
        </Badge>
      </div>

      <ul className="divide-y divide-line">
        {members.map((member) => (
          <li
            key={member.id}
            className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center"
          >
            <div className="flex min-w-0 flex-1 items-start gap-3">
              <span
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-semibold text-primary-strong"
                aria-hidden="true"
              >
                {initial(member.name)}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-ink">{member.name}</p>
                  <Badge variant="primary">{member.member_code}</Badge>
                </div>
                <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
                  <a
                    href={`mailto:${member.email}`}
                    className="inline-flex items-center gap-1 hover:text-ink"
                  >
                    <Mail className="size-3.5" aria-hidden="true" />
                    {member.email}
                  </a>
                  <a
                    href={`tel:${member.phone.replace(/[^0-9+]/g, "")}`}
                    className="inline-flex items-center gap-1 hover:text-ink"
                  >
                    <Phone className="size-3.5" aria-hidden="true" />
                    {member.phone}
                  </a>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:justify-end">
              <Link
                href={`/members/${member.id}/edit`}
                className={buttonStyles({
                  variant: "secondary",
                  size: "sm",
                })}
              >
                <Pencil className="size-4" aria-hidden="true" />
                Edit
              </Link>
              <DeleteMemberButton memberId={member.id} name={member.name} />
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
