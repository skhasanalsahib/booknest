"use client";

import { useActionState } from "react";
import { BookUp, Loader2 } from "lucide-react";
import { Notice } from "@/components/ui/notice";
import { Button } from "@/components/ui/button";
import { issueBook } from "@/lib/actions/issues";
import { cn } from "@/lib/cn";
import type { IssueBookOption, IssueMemberOption } from "@/lib/types";

export function IssueForm({
  books,
  members,
}: {
  books: IssueBookOption[];
  members: IssueMemberOption[];
}) {
  const [state, formAction, pending] = useActionState(issueBook, undefined);
  const fieldErrors = state?.fieldErrors ?? {};
  const hasBooks = books.length > 0;
  const hasEligibleMembers = members.some((member) => member.active_loans < 3);
  const disabled = pending || !hasBooks || !hasEligibleMembers;

  return (
    <form action={formAction} className="space-y-5" noValidate aria-busy={pending}>
      {state?.error ? <Notice tone="danger">{state.error}</Notice> : null}

      {!hasBooks ? (
        <Notice tone="info">
          No copies are available right now. Return a book or add copies before
          issuing.
        </Notice>
      ) : null}

      {hasBooks && !hasEligibleMembers ? (
        <Notice tone="info">
          Every member already has 3 active loans. Return a book before issuing
          another.
        </Notice>
      ) : null}

      <div className="space-y-2">
        <label htmlFor="book_id" className="block text-sm font-medium text-ink">
          Book
        </label>
        <select
          id="book_id"
          name="book_id"
          defaultValue=""
          disabled={!hasBooks || pending}
          aria-invalid={fieldErrors.book_id ? true : undefined}
          aria-describedby={
            fieldErrors.book_id
              ? "book_id-hint book_id-error"
              : "book_id-hint"
          }
          className={cn(
            "h-11 w-full rounded-field border bg-surface px-3 text-sm text-ink transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-muted",
            fieldErrors.book_id ? "border-danger" : "border-line",
          )}
          required
        >
          <option value="" disabled>
            Choose an available book
          </option>
          {books.map((book) => (
            <option key={book.id} value={book.id}>
              {book.title} — {book.author} ({book.available_copies} available)
            </option>
          ))}
        </select>
        <p id="book_id-hint" className="text-xs leading-5 text-muted">
          Only titles with at least one available copy are listed.
        </p>
        {fieldErrors.book_id ? (
          <p id="book_id-error" role="alert" className="text-xs font-medium text-danger">
            {fieldErrors.book_id}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <label
          htmlFor="member_id"
          className="block text-sm font-medium text-ink"
        >
          Member
        </label>
        <select
          id="member_id"
          name="member_id"
          defaultValue=""
          disabled={!hasEligibleMembers || pending}
          aria-invalid={fieldErrors.member_id ? true : undefined}
          aria-describedby={
            fieldErrors.member_id
              ? "member_id-hint member_id-error"
              : "member_id-hint"
          }
          className={cn(
            "h-11 w-full rounded-field border bg-surface px-3 text-sm text-ink transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-muted",
            fieldErrors.member_id ? "border-danger" : "border-line",
          )}
          required
        >
          <option value="" disabled>
            Choose a member
          </option>
          {members.map((member) => (
            <option
              key={member.id}
              value={member.id}
              disabled={member.active_loans >= 3}
            >
              {member.name} ({member.member_code}) — {member.active_loans}/3 active
            </option>
          ))}
        </select>
        <p id="member_id-hint" className="text-xs leading-5 text-muted">
          A member can hold at most 3 active loans. Full members are disabled.
        </p>
        {fieldErrors.member_id ? (
          <p id="member_id-error" role="alert" className="text-xs font-medium text-danger">
            {fieldErrors.member_id}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-5 text-muted">
          Due date is set to 14 days from today. One copy is reserved
          immediately.
        </p>
        <Button type="submit" disabled={disabled} aria-live="polite">
          {pending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <BookUp className="size-4" aria-hidden="true" />
          )}
          {pending ? "Issuing…" : "Issue book"}
        </Button>
      </div>
    </form>
  );
}
