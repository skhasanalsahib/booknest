import { io } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { BookRow, DashboardCounts } from "@/lib/types";
import { getCurrentUser } from "./auth";

// The due-date comparison must use the request date, not a build-time date.
async function today(): Promise<string> {
  await io();
  return new Date().toISOString().slice(0, 10);
}

export async function getDashboardCounts(): Promise<DashboardCounts> {
  await getCurrentUser();

  const supabase = await createClient();
  const currentDate = await today();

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
  const currentDate = await today();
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
