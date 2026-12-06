import { createClient } from "@/lib/supabase/server";
import type {
  BookRow,
  CategorySummary,
  DashboardOverview,
} from "@/lib/types";
import { getCurrentUser } from "./auth";
import {
  getRequestDate,
  ISSUE_SELECT,
  toActiveIssue,
  type JoinedIssue,
} from "./issue-utils";

type BookSummaryRow = Pick<
  BookRow,
  "category" | "total_copies" | "available_copies"
>;

export async function getDashboardOverview(): Promise<DashboardOverview> {
  await getCurrentUser();

  const supabase = await createClient();
  const currentDate = await getRequestDate();

  const [
    booksResult,
    membersResult,
    issuedResult,
    overdueCountResult,
    overdueResult,
    activeResult,
  ] = await Promise.all([
    supabase
      .from("books")
      .select("category, total_copies, available_copies"),
    supabase.from("members").select("id", { count: "exact", head: true }),
    supabase
      .from("issues")
      .select("id", { count: "exact", head: true })
      .is("return_date", null),
    supabase
      .from("issues")
      .select("id", { count: "exact", head: true })
      .is("return_date", null)
      .lt("due_date", currentDate),
    supabase
      .from("issues")
      .select(ISSUE_SELECT)
      .is("return_date", null)
      .lt("due_date", currentDate)
      .order("due_date", { ascending: true })
      .limit(3),
    supabase
      .from("issues")
      .select(ISSUE_SELECT)
      .is("return_date", null)
      .order("issue_date", { ascending: false })
      .limit(5),
  ]);

  const error =
    booksResult.error ??
    membersResult.error ??
    issuedResult.error ??
    overdueCountResult.error ??
    overdueResult.error ??
    activeResult.error;

  if (error) {
    throw new Error(`Could not load the dashboard overview: ${error.message}`);
  }

  const bookRows = (booksResult.data ?? []) as BookSummaryRow[];
  const categoryTotals = new Map<
    string,
    { totalCopies: number; availableCopies: number }
  >();

  for (const book of bookRows) {
    const current = categoryTotals.get(book.category) ?? {
      totalCopies: 0,
      availableCopies: 0,
    };

    current.totalCopies += book.total_copies;
    current.availableCopies += book.available_copies;
    categoryTotals.set(book.category, current);
  }

  const categories: CategorySummary[] = Array.from(
    categoryTotals,
    ([category, totals]) => ({ category, ...totals }),
  ).sort(
    (a, b) =>
      b.totalCopies - a.totalCopies || a.category.localeCompare(b.category),
  );

  const totalCopies = bookRows.reduce(
    (sum, book) => sum + book.total_copies,
    0,
  );
  const availableCopies = bookRows.reduce(
    (sum, book) => sum + book.available_copies,
    0,
  );
  const overdueIssues = (
    (overdueResult.data ?? []) as unknown as JoinedIssue[]
  ).map((issue) => toActiveIssue(issue, currentDate));
  const activeIssues = (
    (activeResult.data ?? []) as unknown as JoinedIssue[]
  ).map((issue) => toActiveIssue(issue, currentDate));

  return {
    counts: {
      totalBooks: totalCopies,
      booksIssued: issuedResult.count ?? 0,
      overdueBooks: overdueCountResult.count ?? 0,
      totalMembers: membersResult.count ?? 0,
    },
    overdueIssues,
    activeIssues,
    availableCopies,
    issuedCopies: Math.max(0, totalCopies - availableCopies),
    categories,
  };
}

export async function getOverdueCount(): Promise<number> {
  await getCurrentUser();

  const supabase = await createClient();
  const currentDate = await getRequestDate();
  const { count, error } = await supabase
    .from("issues")
    .select("id", { count: "exact", head: true })
    .is("return_date", null)
    .lt("due_date", currentDate);

  if (error) {
    throw new Error(`Could not load the overdue count: ${error.message}`);
  }

  return count ?? 0;
}
