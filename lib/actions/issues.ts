"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/data/auth";
import { createClient } from "@/lib/supabase/server";
import type {
  IssueFormField,
  IssueFormState,
  IssueRow,
  ReturnBookState,
} from "@/lib/types";
import { isUuid } from "@/lib/validation";

function issueError(error: { message: string }): IssueFormState {
  const message = error.message.toLowerCase();

  if (message.includes("no copies available")) {
    return {
      fieldErrors: {
        book_id: "No copies available. Choose another book or return a copy.",
      },
    };
  }

  if (message.includes("already has 3 active loans")) {
    return {
      fieldErrors: {
        member_id:
          "This member already has 3 active loans. Return one before issuing another.",
      },
    };
  }

  if (message.includes("book not found")) {
    return {
      fieldErrors: { book_id: "This book could not be found. Refresh and retry." },
    };
  }

  if (message.includes("member not found")) {
    return {
      fieldErrors: {
        member_id: "This member could not be found. Refresh and retry.",
      },
    };
  }

  if (message.includes("signed in")) {
    return { error: "Your session expired. Sign in again." };
  }

  return { error: "Could not issue this book right now. Please try again." };
}

function returnError(message: string): ReturnBookState {
  const lower = message.toLowerCase();

  if (lower.includes("already been returned")) {
    return {
      error: "This book has already been returned. Refresh the active loans.",
    };
  }

  if (lower.includes("loan not found")) {
    return {
      error: "This loan could not be found. It may already be returned.",
    };
  }

  if (lower.includes("signed in")) {
    return { error: "Your session expired. Sign in again." };
  }

  return { error: "Could not return this book right now. Please try again." };
}

export async function issueBook(
  _previousState: IssueFormState | undefined,
  formData: FormData,
): Promise<IssueFormState> {
  await getCurrentUser();

  const bookId = String(formData.get("book_id") ?? "");
  const memberId = String(formData.get("member_id") ?? "");
  const fieldErrors: Partial<Record<IssueFormField, string>> = {};

  if (!isUuid(bookId)) {
    fieldErrors.book_id = "Choose a book.";
  }

  if (!isUuid(memberId)) {
    fieldErrors.member_id = "Choose a member.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("issue_book", {
    p_book_id: bookId,
    p_member_id: memberId,
  });

  if (error) {
    return issueError(error);
  }

  const issue = (Array.isArray(data) ? data[0] : data) as IssueRow | null;

  revalidatePath("/issues");
  revalidatePath("/dashboard");
  revalidatePath("/books");
  revalidatePath("/members");

  const due = issue?.due_date
    ? `&due=${encodeURIComponent(issue.due_date)}`
    : "";

  redirect(`/issues?mode=issue&issued=1${due}`);
}

export async function returnBook(
  _previousState: ReturnBookState | undefined,
  formData: FormData,
): Promise<ReturnBookState> {
  await getCurrentUser();

  const issueId = String(formData.get("issue_id") ?? "");

  if (!isUuid(issueId)) {
    return { error: "This loan could not be found." };
  }

  const returnTo =
    String(formData.get("return_to") ?? "") === "overdue"
      ? "overdue"
      : "issues";
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("return_book", {
    p_issue_id: issueId,
  });

  if (error) {
    return returnError(error.message);
  }

  const issue = (Array.isArray(data) ? data[0] : data) as IssueRow | null;
  const fine = Number(issue?.fine_amount ?? 0);
  const query = `returned=1&fine=${encodeURIComponent(String(fine))}`;

  revalidatePath("/issues");
  revalidatePath("/dashboard");
  revalidatePath("/overdue");
  revalidatePath("/books");
  revalidatePath("/members");

  redirect(
    returnTo === "overdue"
      ? `/overdue?${query}`
      : `/issues?mode=return&${query}`,
  );
}
