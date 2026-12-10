"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Loader2, Save } from "lucide-react";
import { Button, buttonStyles } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { TextField } from "@/components/ui/text-field";
import { createMember, updateMember } from "@/lib/actions/members";
import type { MemberRow } from "@/lib/types";

export function MemberForm({
  mode,
  member,
}: {
  mode: "create" | "edit";
  member?: MemberRow;
}) {
  const action = mode === "create" ? createMember : updateMember;
  const [state, formAction, pending] = useActionState(action, undefined);
  const fieldErrors = state?.fieldErrors ?? {};
  const editing = mode === "edit";

  return (
    <form action={formAction} className="space-y-5" noValidate aria-busy={pending}>
      {editing && member ? (
        <input type="hidden" name="id" value={member.id} />
      ) : null}

      {state?.error ? <Notice tone="danger">{state.error}</Notice> : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          id="name"
          name="name"
          label="Name"
          defaultValue={member?.name}
          error={fieldErrors.name}
          placeholder="Ayesha Rahman…"
          autoComplete="name"
          maxLength={200}
          required
          className="sm:col-span-2"
        />

        <TextField
          id="member_code"
          name="member_code"
          label="Member code"
          defaultValue={member?.member_code}
          error={fieldErrors.member_code}
          hint="Unique. Letters, numbers, and hyphens only."
          placeholder="BN-2026-001…"
          autoComplete="off"
          spellCheck={false}
          autoCapitalize="characters"
          maxLength={20}
          required
        />

        <TextField
          id="phone"
          name="phone"
          label="Phone"
          type="tel"
          defaultValue={member?.phone}
          error={fieldErrors.phone}
          placeholder="01711000001…"
          autoComplete="tel"
          maxLength={20}
          required
        />

        <TextField
          id="email"
          name="email"
          label="Email"
          type="email"
          defaultValue={member?.email}
          error={fieldErrors.email}
          placeholder="member@example.com…"
          autoComplete="email"
          spellCheck={false}
          maxLength={200}
          required
          className="sm:col-span-2"
        />
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:justify-end">
        <Link
          href="/members"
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
              : "Add member"}
        </Button>
      </div>
    </form>
  );
}
