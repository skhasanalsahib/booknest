"use client";

import { useActionState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteBook } from "@/lib/actions/books";

export function DeleteBookButton({
  bookId,
  title,
}: {
  bookId: string;
  title: string;
}) {
  const [state, formAction, pending] = useActionState(deleteBook, undefined);

  return (
    <div>
      <form
        action={formAction}
        onSubmit={(event) => {
          if (
            !window.confirm(
              `Delete "${title}"? This cannot be undone. Books with loan history cannot be deleted.`,
            )
          ) {
            event.preventDefault();
          }
        }}
      >
        <input type="hidden" name="id" value={bookId} />
        <Button
          type="submit"
          variant="danger"
          size="sm"
          disabled={pending}
          aria-live="polite"
        >
          {pending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Trash2 className="size-4" aria-hidden="true" />
          )}
          {pending ? "Deleting..." : "Delete"}
        </Button>
      </form>
      {state?.error ? (
        <p role="alert" className="mt-1 max-w-52 text-xs leading-5 text-danger">
          {state.error}
        </p>
      ) : null}
    </div>
  );
}
