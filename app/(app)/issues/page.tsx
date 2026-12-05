import type { Metadata } from "next";
import { ArrowLeftRight } from "lucide-react";
import { PagePlaceholder } from "@/components/ui/page-placeholder";

export const metadata: Metadata = {
  title: "Issue/Return",
};

export default function IssuesPage() {
  return (
    <PagePlaceholder
      icon={ArrowLeftRight}
      title="Issue and return desk is next"
      description="Issue a book for 14 days or return one with an automatic fine. Both actions run as single database transactions."
    />
  );
}
