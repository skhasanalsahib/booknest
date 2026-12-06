import { io } from "next/cache";
import type { ActiveIssue, IssueRow } from "@/lib/types";

const MS_PER_DAY = 86_400_000;

export const ISSUE_SELECT =
  "id, book_id, member_id, issue_date, due_date, return_date, fine_amount, books(title, author, isbn), members(member_code, name, email)";

export type JoinedIssue = IssueRow & {
  books: { title: string; author: string; isbn: string } | null;
  members: { member_code: string; name: string; email: string } | null;
};

export async function getRequestDate(): Promise<string> {
  await io();
  return new Date().toISOString().slice(0, 10);
}

function dateToUtc(value: string): number {
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);

  return Date.UTC(year, month - 1, day);
}

function daysBetween(from: string, to: string): number {
  return Math.round((dateToUtc(to) - dateToUtc(from)) / MS_PER_DAY);
}

export function toActiveIssue(
  raw: JoinedIssue,
  currentDate: string,
): ActiveIssue {
  const { books, members, ...issue } = raw;
  const daysUntilDue = daysBetween(currentDate, issue.due_date);

  return {
    ...issue,
    book: books,
    member: members,
    days_until_due: daysUntilDue,
    current_fine: Math.max(0, -daysUntilDue) * 5,
  };
}
