import type { Metadata } from "next";
import { AlertCircle } from "lucide-react";
import { PagePlaceholder } from "@/components/ui/page-placeholder";

export const metadata: Metadata = {
  title: "Overdue",
};

export default function OverduePage() {
  return (
    <PagePlaceholder
      icon={AlertCircle}
      title="Overdue tracking is next"
      description="Active loans past their due date will appear here with days late, the current fine, and an inline return action."
    />
  );
}
