import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import { PagePlaceholder } from "@/components/ui/page-placeholder";

export const metadata: Metadata = {
  title: "Books",
};

export default function BooksPage() {
  return (
    <PagePlaceholder
      icon={BookOpen}
      title="Book catalogue is next"
      description="Add, edit, search, and remove books here. ISBN uniqueness and copy counts are already enforced by the database."
    />
  );
}
