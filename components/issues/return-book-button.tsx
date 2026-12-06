"use client";

import { useActionState } from "react";
import { Loader2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { returnBook } from "@/lib/actions/issues";
import { formatMoney } from "@/lib/format";

export function ReturnBookButton({
  issueId,
  bookTitle,
  memberName,
  currentFine,
  returnTo = "issues",
}: {
  issueId: string;
  bookTitle: string;
  memberName: string;
  currentFine: number;
  returnTo?: "issues" | "overdue";
}) {
  const [state, formAction, pending] = useActionState(returnBook, undefined);

  return (
    <div className="sm:text-right">
      <form
        action={formAction}
        onSubmit={(event) => {
          if (
            !window.confirm(
              `Return "${bookTitle}" from ${memberName}? Current fine: ${formatMoney(currentFine)}.`,
            )
          ) {
            event.preventDefault();
          }
        }}
      >
        <input type="hidden" name="issue_id" value={issueId} />
        <input type="hidden" name="return_to" value={returnTo} />
        <Button
          type="submit"
          variant="secondary"
          size="sm"
          disabled={pending}
          aria-live="polite"
        >
          {pending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <RotateCcw className="size-4" aria-hidden="true" />
          )}
          {pending ? "Returning..." : "Return"}
        </Button>
      </form>
      {state?.error ? (
        <p role="alert" className="mt-1 max-w-56 text-xs leading-5 text-danger">
          {state.error}
        </p>
      ) : null}
    </div>
  );
}
