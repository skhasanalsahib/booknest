import { createClient } from "@/lib/supabase/server";
import type { BookRow, DashboardCounts } from "@/lib/types";
import { getCurrentUser } from "./auth";

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function getDashboardCounts(): Promise<DashboardCounts> {
  await getCurrentUser();

  const supabase = await createClient();
  const currentDate = today();

  const [booksResult, membersResult, issuedResult, overdueResult] =
    await Promise.all([
      supabase.from("books").select("total_copies"),
      supabase
        .from("members")
        .select("id", { count: "exact", head: true }),
      supabase
        .from("issues")
        .select("id", { count: "exact", head: true })
        .is("return_date", null),
      supabase
        .from("issues")
        .select("id", { count: "exact", head: true })
        .is("return_date", null)
        .lt("due_date", currentDate),
    ]);

  const error =
    booksResult.error ??
    membersResult.error ??
    issuedResult.error ??
    overdueResult.error;

  if (error) {
    throw new Error(`Could not load dashboard counts: ${error.message}`);
  }

  const bookRows = (booksResult.data ?? []) as Pick<BookRow, "total_copies">[];

  return {
    totalBooks: bookRows.reduce((sum, book) => sum + book.total_copies, 0),
    booksIssued: issuedResult.count ?? 0,
    overdueBooks: overdueResult.count ?? 0,
    totalMembers: membersResult.count ?? 0,
  };
}

export async function getOverdueCount(): Promise<number> {
  await getCurrentUser();

  const supabase = await createClient();
  const { count, error } = await supabase
    .from("issues")
    .select("id", { count: "exact", head: true })
    .is("return_date", null)
    .lt("due_date", today());

  if (error) {
    throw new Error(`Could not load the overdue count: ${error.message}`);
  }

  return count ?? 0;
}
