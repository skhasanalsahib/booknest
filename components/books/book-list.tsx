import Link from "next/link";
import { Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { BookRow } from "@/lib/types";
import { DeleteBookButton } from "./delete-book-button";

export function BookList({ books }: { books: BookRow[] }) {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <h2 className="text-sm font-semibold text-ink">Catalogue</h2>
        <Badge variant="neutral">
          {books.length} {books.length === 1 ? "title" : "titles"}
        </Badge>
      </div>

      <ul className="divide-y divide-line">
        {books.map((book) => {
          const available = book.available_copies;
          const total = book.total_copies;
          const copyVariant =
            available === 0
              ? "danger"
              : available < total
                ? "warning"
                : "success";

          return (
            <li
              key={book.id}
              className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-ink">{book.title}</p>
                  <Badge variant="neutral">{book.category}</Badge>
                </div>
                <p className="mt-1 text-sm text-muted">{book.author}</p>
                <p className="mt-1 text-xs text-muted">ISBN {book.isbn}</p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 sm:flex-col sm:items-end">
                <Badge variant={copyVariant}>
                  {available} of {total} available
                </Badge>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/books/${book.id}/edit`}
                    className={buttonStyles({
                      variant: "secondary",
                      size: "sm",
                    })}
                  >
                    <Pencil className="size-4" aria-hidden="true" />
                    Edit
                  </Link>
                  <DeleteBookButton bookId={book.id} title={book.title} />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
