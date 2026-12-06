export type BookRow = {
  id: string;
  title: string;
  author: string;
  isbn: string;
  category: string;
  total_copies: number;
  available_copies: number;
  created_at: string;
};

export type MemberRow = {
  id: string;
  member_code: string;
  name: string;
  email: string;
  phone: string;
  created_at: string;
};

export type IssueRow = {
  id: string;
  book_id: string;
  member_id: string;
  issue_date: string;
  due_date: string;
  return_date: string | null;
  fine_amount: number;
};

export type DashboardCounts = {
  totalBooks: number;
  booksIssued: number;
  overdueBooks: number;
  totalMembers: number;
};

export type CategorySummary = {
  category: string;
  totalCopies: number;
  availableCopies: number;
};

export type DashboardOverview = {
  counts: DashboardCounts;
  overdueIssues: ActiveIssue[];
  activeIssues: ActiveIssue[];
  availableCopies: number;
  issuedCopies: number;
  categories: CategorySummary[];
};

export type BookFormField =
  | "title"
  | "author"
  | "isbn"
  | "category"
  | "total_copies";

export type BookFormState = {
  error?: string;
  fieldErrors?: Partial<Record<BookFormField, string>>;
};

export type DeleteBookState = {
  error?: string;
};

export type MemberFormField = "member_code" | "name" | "email" | "phone";

export type MemberFormState = {
  error?: string;
  fieldErrors?: Partial<Record<MemberFormField, string>>;
};

export type DeleteMemberState = {
  error?: string;
};

export type IssueBookOption = Pick<
  BookRow,
  "id" | "title" | "author" | "isbn" | "available_copies"
>;

export type IssueMemberOption = Pick<
  MemberRow,
  "id" | "member_code" | "name" | "email"
> & {
  active_loans: number;
};

export type ActiveIssue = IssueRow & {
  book: { title: string; author: string; isbn: string } | null;
  member: { member_code: string; name: string; email: string } | null;
  days_until_due: number;
  current_fine: number;
};

export type IssueFormField = "book_id" | "member_id";

export type IssueFormState = {
  error?: string;
  fieldErrors?: Partial<Record<IssueFormField, string>>;
};

export type ReturnBookState = {
  error?: string;
};

export type CurrentUser = {
  id: string;
  email: string;
};

export type LoginState = {
  error: string;
  email?: string;
};
