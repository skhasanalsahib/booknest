import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { BookX, ChevronLeft } from "lucide-react";
import { BookForm } from "@/components/books/book-form";
import { BookFormSkeleton } from "@/components/books/book-form-skeleton";
import { buttonStyles } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { getBookById } from "@/lib/data/books";
import { isUuid } from "@/lib/validation";

export const metadata: Metadata = {
  title: "Edit Book",
};

type EditBookParams = Promise<{ id: string }>;

export default function EditBookPage({ params }: { params: EditBookParams }) {
  return (
    <Suspense fallback={<BookFormSkeleton />}>
      <EditBookContent params={params} />
    </Suspense>
  );
}

async function EditBookContent({ params }: { params: EditBookParams }) {
  const { id } = await params;
  const book = isUuid(id) ? await getBookById(id) : null;

  if (!book) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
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
        <Card>
          <EmptyState
            icon={<BookX aria-hidden="true" />}
            title="Book not found"
            description="This book may have been deleted, or the link is no longer valid."
            action={
              <Link href="/books" className={buttonStyles()}>
                View all books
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
          Edit book
        </h2>
        <p className="mt-1 text-sm leading-6 text-muted">
          Update the book details or the number of copies.
        </p>
      </div>

      <Card className="p-6 sm:p-8">
        <BookForm mode="edit" book={book} />
      </Card>
    </div>
  );
}
