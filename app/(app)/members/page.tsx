import type { Metadata } from "next";
import { Users } from "lucide-react";
import { PagePlaceholder } from "@/components/ui/page-placeholder";

export const metadata: Metadata = {
  title: "Members",
};

export default function MembersPage() {
  return (
    <PagePlaceholder
      icon={Users}
      title="Member directory is next"
      description="Register members, search by member code, and keep contact details tidy. Member codes are unique in the database."
    />
  );
}
