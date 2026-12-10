"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Loader2, Save } from "lucide-react";
import { Button, buttonStyles } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { TextField } from "@/components/ui/text-field";
import { createBook, updateBook } from "@/lib/actions/books";
import type { BookRow } from "@/lib/types";

export function BookForm({
  mode,
  book,
}: {
  mode: "create" | "edit";
  book?: BookRow;
}) {
  const action = mode === "create" ? createBook : updateBook;
  const [state, formAction, pending] = useActionState(action, undefined);
  const fieldErrors = state?.fieldErrors ?? {};
  const editing = mode === "edit";

  return (
    <form action={formAction} className="space-y-5" noValidate aria-busy={pending}>
      {editing && book ? (
        <input type="hidden" name="id" value={book.id} />
      ) : null}

      {state?.error ? <Notice tone="danger">{state.error}</Notice> : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          id="title"
          name="title"
          label="Title"
          defaultValue={book?.title}
          error={fieldErrors.title}
          placeholder="The Old Man and the Sea…"
          autoComplete="off"
          maxLength={200}
          required
          className="sm:col-span-2"
        />

        <TextField
          id="author"
          name="author"
          label="Authors"
          defaultValue={book?.author}
          error={fieldErrors.author}
          hint="Separate multiple authors with commas."
          placeholder="Andrew Hunt, David Thomas…"
          autoComplete="off"
          maxLength={1000}
          required
          className="sm:col-span-2"
        />

        <TextField
          id="isbn"
          name="isbn"
          label="ISBN"
          defaultValue={book?.isbn}
          error={fieldErrors.isbn}
          hint="ISBN-10 or ISBN-13. Spaces and hyphens are removed."
          placeholder="9780684801223…"
          autoComplete="off"
          spellCheck={false}
          maxLength={20}
          required
          className="sm:col-span-2"
        />

        <TextField
          id="category"
          name="category"
          label="Category"
          defaultValue={book?.category}
          error={fieldErrors.category}
          placeholder="Fiction…"
          autoComplete="off"
          maxLength={80}
          required
        />

        <TextField
          id="total_copies"
          name="total_copies"
          label="Total copies"
          type="number"
          defaultValue={book?.total_copies ?? 1}
          error={fieldErrors.total_copies}
          hint={
            editing
              ? "Available copies adjust automatically. Total cannot go below active loans."
              : "Available copies start equal to total copies."
          }
          min={1}
          max={10000}
          step={1}
          inputMode="numeric"
          required
        />
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:justify-end">
        <Link
          href="/books"
          className={buttonStyles({ variant: "secondary", size: "md" })}
        >
          Cancel
        </Link>
        <Button type="submit" disabled={pending} aria-live="polite">
          {pending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="size-4" aria-hidden="true" />
          )}
          {pending
            ? "Saving…"
            : editing
              ? "Save changes"
              : "Add book"}
        </Button>
      </div>
    </form>
  );
}
