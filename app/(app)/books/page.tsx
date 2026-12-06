import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { BookOpen, Plus, SearchX } from "lucide-react";
import { BookList } from "@/components/books/book-list";
import { BookListSkeleton } from "@/components/books/book-list-skeleton";
import { BookSearch } from "@/components/books/book-search";
import { buttonStyles } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Notice } from "@/components/ui/notice";
import { getBooks } from "@/lib/data/books";

export const metadata: Metadata = {
  title: "Books",
};

type BooksSearchParams = {
  q?: string | string[];
  created?: string | string[];
  updated?: string | string[];
  deleted?: string | string[];
};

function firstValue(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default function BooksPage({
  searchParams,
}: {
  searchParams: Promise<BooksSearchParams>;
}) {
  return (
    <Suspense fallback={<BookListSkeleton />}>
      <BooksContent searchParams={searchParams} />
    </Suspense>
  );
}

async function BooksContent({
  searchParams,
}: {
  searchParams: Promise<BooksSearchParams>;
}) {
  const params = await searchParams;
  const query = firstValue(params.q).trim().slice(0, 100);
  const books = await getBooks(query);
  const totalCopies = books.reduce(
    (sum, book) => sum + book.total_copies,
    0,
  );

  const flash = firstValue(params.created)
    ? {
        tone: "success" as const,
        message: "Book added to the catalogue.",
      }
    : firstValue(params.updated)
      ? {
          tone: "success" as const,
          message: "Book details updated.",
        }
      : firstValue(params.deleted)
        ? {
            tone: "success" as const,
            message: "Book deleted from the catalogue.",
          }
        : null;

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
            Catalogue
          </p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-ink">
            {query ? "Search results" : "All books"}
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">
            {books.length} {books.length === 1 ? "title" : "titles"} and{" "}
            {totalCopies} {totalCopies === 1 ? "copy" : "copies"}
            {query ? ` matching “${query}”.` : " in the collection."}
          </p>
        </div>
        <Link href="/books/new" className={buttonStyles({ size: "md" })}>
          <Plus className="size-4" aria-hidden="true" />
          Add Book
        </Link>
      </section>

      <BookSearch query={query} />

      {flash ? <Notice tone={flash.tone}>{flash.message}</Notice> : null}

      {books.length === 0 ? (
        <Card>
          {query ? (
            <EmptyState
              icon={<SearchX aria-hidden="true" />}
              title="No books match your search"
              description={`Nothing found for “${query}”. Try a different title, author, ISBN, or category.`}
              action={
                <Link
                  href="/books"
                  className={buttonStyles({ variant: "secondary" })}
                >
                  Clear search
                </Link>
              }
            />
          ) : (
            <EmptyState
              icon={<BookOpen aria-hidden="true" />}
              title="No books yet"
              description="Add your first book to start the catalogue. ISBN uniqueness and copy counts are enforced by the database."
              action={
                <Link href="/books/new" className={buttonStyles()}>
                  <Plus className="size-4" aria-hidden="true" />
                  Add Book
                </Link>
              }
            />
          )}
        </Card>
      ) : (
        <BookList books={books} />
      )}
    </div>
  );
}
