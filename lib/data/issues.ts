import { createClient } from "@/lib/supabase/server";
import type {
  ActiveIssue,
  IssueBookOption,
  IssueMemberOption,
} from "@/lib/types";
import { getCurrentUser } from "./auth";
import {
  getRequestDate,
  ISSUE_SELECT,
  toActiveIssue,
  type JoinedIssue,
} from "./issue-utils";

export type IssueDeskData = {
  issues: ActiveIssue[];
  books: IssueBookOption[];
  members: IssueMemberOption[];
  overdueCount: number;
  eligibleMembers: number;
};

export type OverdueDeskData = {
  issues: ActiveIssue[];
  totalFine: number;
  affectedMembers: number;
  oldestDaysLate: number;
};

export async function getIssueDesk(): Promise<IssueDeskData> {
  await getCurrentUser();

  const supabase = await createClient();
  const currentDate = await getRequestDate();

  const [issuesResult, booksResult, membersResult] = await Promise.all([
    supabase
      .from("issues")
      .select(ISSUE_SELECT)
      .is("return_date", null)
      .order("due_date", { ascending: true }),
    supabase
      .from("books")
      .select("id, title, author, isbn, available_copies")
      .gt("available_copies", 0)
      .order("title", { ascending: true }),
    supabase
      .from("members")
      .select("id, member_code, name, email")
      .order("name", { ascending: true }),
  ]);

  const error = issuesResult.error ?? booksResult.error ?? membersResult.error;

  if (error) {
    throw new Error(`Could not load the circulation desk: ${error.message}`);
  }

  const rawIssues = (issuesResult.data ?? []) as unknown as JoinedIssue[];
  const activeCounts = new Map<string, number>();

  for (const issue of rawIssues) {
    activeCounts.set(issue.member_id, (activeCounts.get(issue.member_id) ?? 0) + 1);
  }

  const issues = rawIssues.map((issue) => toActiveIssue(issue, currentDate));

  const members: IssueMemberOption[] = (
    (membersResult.data ?? []) as Pick<
      IssueMemberOption,
      "id" | "member_code" | "name" | "email"
    >[]
  ).map((member) => ({
    ...member,
    active_loans: activeCounts.get(member.id) ?? 0,
  }));

  return {
    issues,
    books: (booksResult.data ?? []) as IssueBookOption[],
    members,
    overdueCount: issues.filter((issue) => issue.days_until_due < 0).length,
    eligibleMembers: members.filter((member) => member.active_loans < 3).length,
  };
}

export async function getOverdueDesk(): Promise<OverdueDeskData> {
  await getCurrentUser();

  const supabase = await createClient();
  const currentDate = await getRequestDate();

  const { data, error } = await supabase
    .from("issues")
    .select(ISSUE_SELECT)
    .is("return_date", null)
    .lt("due_date", currentDate)
    .order("due_date", { ascending: true });

  if (error) {
    throw new Error(`Could not load overdue loans: ${error.message}`);
  }

  const issues = ((data ?? []) as unknown as JoinedIssue[]).map((issue) =>
    toActiveIssue(issue, currentDate),
  );

  return {
    issues,
    totalFine: issues.reduce((sum, issue) => sum + issue.current_fine, 0),
    affectedMembers: new Set(issues.map((issue) => issue.member_id)).size,
    oldestDaysLate: issues.reduce(
      (oldest, issue) => Math.max(oldest, -issue.days_until_due),
      0,
    ),
  };
}
