"use client";

import { useActionState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteMember } from "@/lib/actions/members";

export function DeleteMemberButton({
  memberId,
  name,
}: {
  memberId: string;
  name: string;
}) {
  const [state, formAction, pending] = useActionState(deleteMember, undefined);

  return (
    <div>
      <form
        action={formAction}
        onSubmit={(event) => {
          if (
            !window.confirm(
              `Delete "${name}"? This cannot be undone. Members with loan history cannot be deleted.`,
            )
          ) {
            event.preventDefault();
          }
        }}
      >
        <input type="hidden" name="id" value={memberId} />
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
