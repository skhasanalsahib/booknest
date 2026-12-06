import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { BookForm } from "@/components/books/book-form";
import { buttonStyles } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Add Book",
};

export default function NewBookPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href="/books"
          className={buttonStyles({
            variant: "ghost",
            size: "sm",
            className: "-ml-3",
          })}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          Back to books
        </Link>
        <h2 className="mt-3 text-xl font-semibold tracking-tight text-ink">
          Add a book
        </h2>
        <p className="mt-1 text-sm leading-6 text-muted">
          Enter the book details. New copies start as available.
        </p>
      </div>

      <Card className="p-6 sm:p-8">
        <BookForm mode="create" />
      </Card>
    </div>
  );
}
