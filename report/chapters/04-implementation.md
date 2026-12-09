# Chapter 4. Implementation

## 4.1 Tools and versions

Versions below are read from `package.json` and the installed packages in this
repository. Requirements in `package.json` sometimes use a range; installed
versions are shown separately.

| Tool | Required version in repository | Installed version checked | Purpose |
| --- | --- | --- | --- |
| Node.js | Not pinned in `package.json`; Next.js requirements must be met. | `v24.19.0` | Runtime and npm scripts. |
| npm | Not pinned. | `11.17.0` | Dependency installation and scripts. |
| Next.js | `16.5.0` | `16.5.0` | App Router, Server Components, Server Actions, Vercel deployment. |
| React | `19.3.1` | `19.3.1` | Components. |
| React DOM | `19.3.1` | `19.3.1` | Browser rendering. |
| TypeScript | `^5` | `5.9.3` | Static types. Target ES2017; strict mode. |
| Tailwind CSS | `4.3.3` | `4.3.3` | Styling. |
| `@tailwindcss/turbopack` | `4.3.3` | `4.3.3` | Tailwind integration. |
| `@supabase/supabase-js` | `^2.120.0` | `2.120.0` | Supabase API and RPC. |
| `@supabase/ssr` | `^0.12.7` | `0.12.7` | Cookie-aware SSR Supabase clients. |
| `lucide-react` | `^1.88.0` | `1.88.0` | Icons. |
| ESLint | `^10` | `10.16.0` | Linting. |
| `eslint-config-next` | `16.5.0` | `16.5.0` | Next.js ESLint rules. |
| Supabase PostgreSQL | Managed service | Not checked live | Persistent database. |
| Supabase Auth | Managed service | Not checked live | Librarian authentication. |
| Vercel | Free tier named in repo docs | Not checked live | Hosting. |
| PostgreSQL `pgcrypto` | Extension in migration | Not checked live | `gen_random_uuid()`. |

Table 4.1: Tools and versions.

**Build commands.**

```bash
npm install
npm run dev
npm run lint
npx tsc --noEmit
npm run build
npm run start
```

There is no `npm test` script. `npx tsc --noEmit` is a separate typecheck;
`npm run build` also runs generated Next.js type checking.

## 4.2 Folder structure

```txt
app/
  layout.tsx                  root HTML, Inter + Sora, metadata
  page.tsx                    redirect to dashboard
  login/                      public login page + client form
  (app)/
    layout.tsx                protected app shell + overdue count
    dashboard/page.tsx        overview
    books/page.tsx            list + search + flash
    books/new/page.tsx        add book
    books/[id]/edit/page.tsx  edit book
    members/page.tsx          list + search + flash
    members/new/page.tsx      add member
    members/[id]/edit/page.tsx edit member
    issues/page.tsx           issue + return + counts
    overdue/page.tsx          overdue list + summary + return
    error.tsx                 recovery
components/
  layout/                     app shell, sidebar, header, logout
  dashboard/                  cards, actions, health, attention, recent loans
  books/                      list, form, search, delete
  members/                    list, form, search, delete
  issues/                     issue form, active list, return
  overdue/                    summary + skeleton
  ui/                         button, card, badge, field, notice, empty, skeleton
lib/
  actions/                    auth, books, members, issues server actions
  data/                       auth, books, members, issues, dashboard reads
  supabase/                   browser, server, proxy clients + config
  format.ts                   date + money + shared formatting
  validation.ts               UUID + email checks
  issue-status.ts             due-status labels
  types.ts                    shared types
supabase/
  migrations/001_schema.sql   schema + RLS + RPC
  migrations/002_book_copies.sql copy-count trigger
  seed.sql                    optional destructive sample reset + sample data
proxy.ts                      session refresh + route checks
docs/                         requirements, database, architecture, setup, tests
report/                       this printable report
```

Table 4.2: Folder structure.

Path alias `@/*` points to repository root. Next.js route group `(app)` protects
pages without appearing in URLs. `app/(app)/dashboard` is served at `/dashboard`.
`app/(app)/issues` is served at `/issues`; query `mode=issue` or `mode=return`
selects a tab. `app/(app)/books/[id]/edit` uses a UUID checked by `isUuid`.
Validation of form fields happens in server actions; database checks still apply.

## 4.3 Module implementation

### Main modules

| Module | Main files | What it does |
| --- | --- | --- |
| Login | `app/login/*`, `lib/actions/auth.ts`, `lib/data/auth.ts`, `proxy.ts` | Email/password login, app password checks, Supabase session, logout, protected routes, current-user checks. |
| Dashboard | `app/(app)/dashboard/page.tsx`, `components/dashboard/*`, `lib/data/dashboard.ts` | Total copies, issued count, overdue count, members, recent loans, overdue items, collection health, quick actions, first-run panel. |
| Books | `app/(app)/books/*`, `components/books/*`, `lib/actions/books.ts`, `lib/data/books.ts` | Search; add; edit; delete guard; title, authors, ISBN, category, copies; available counts; total-copy adjustment. |
| Members | `app/(app)/members/*`, `components/members/*`, `lib/actions/members.ts`, `lib/data/members.ts` | Search; add; edit; delete guard; member code; name; email; phone; unique code. |
| Issue/Return | `app/(app)/issues/page.tsx`, `components/issues/*`, `lib/actions/issues.ts`, `lib/data/issues.ts` | Available-book and eligible-member pickers; issue; active loans; return; current fine; success/error; revalidation. |
| Overdue | `app/(app)/overdue/page.tsx`, `components/overdue/*`, `lib/data/issues.ts`, `components/issues/issue-list.tsx` | Overdue active loans; days late; current fine; affected members; total fine; oldest loan; inline return; all-clear. |
| Shared UI | `components/ui/*`, `lib/format.ts`, `lib/types.ts` | Buttons, cards, badges, forms, notices, empty/loading states, dates, money. |
| Database | `supabase/migrations/*.sql`, `supabase/seed.sql` | Schema, constraints, indexes, RLS, functions, trigger, sample data. |

Table 4.3: Main modules.

### Books

`getBooks(query)` selects all book columns and sorts by title. Search uses
case-insensitive partial matching on title, author, ISBN, category. Input search
text is trimmed, capped at 100 characters, commas, parentheses, and percent
signs are replaced with spaces, and repeated spaces are collapsed. `createBook` inserts `available_copies = total_copies`.
`updateBook` changes title, authors, ISBN, category, total copies. It does not
directly set `available_copies`. The `002` trigger keeps it synchronized.
`deleteBook` maps PostgreSQL foreign-key error `23503` to loan-history error.
Duplicate PostgreSQL error `23505` maps to duplicate ISBN error.

Book server validation checks title and category, comma-separated authors, valid
ISBN-10 or ISBN-13, unique conflicts returned by PostgreSQL, total-copy range,
and total-cannot-go-below-active-loans error. Multiple authors are normalized:
trim names, collapse spaces, remove blank names, rejoin with comma and space,
maximum 10 names, maximum 100 characters per name. Book form itself sets field
maximum lengths. ISBN spaces, hyphens, and letters are normalized before the
server checks format.

### Members

`getMembers(query)` sorts by name and searches name, member code, email, phone.
`createMember` and `updateMember` normalize member code to uppercase, trim,
collapse spaces, lowercase email, trim phone, and keep phone display format.
Member code must match `[A-Z0-9-]{2,20}` after uppercase. Name, email, phone,
required fields, length checks, phone shape, and valid email are checked.
Duplicate PostgreSQL `23505` maps to member-code conflict. Foreign-key `23503`
maps to loan-history delete error. `deleteMember` can delete only a member with
no `issues` rows.

### Issue Book

`IssueForm` lists only `books.available_copies > 0`. It shows book title,
author, available count, member name, member code, and active loans `x/3`. Full
members are disabled. The server action checks `getCurrentUser`, validates
`book_id` and `member_id` UUIDs, calls RPC `issue_book`, maps no-copy, max-loan,
book-not-found, member-not-found, session, and general errors, revalidates
`/issues`, `/dashboard`, `/books`, `/members`, and redirects with `issued=1` and
`due`. Success says 14 days and shows formatted due date when available.

### Return Book

`IssueList` renders active loans sorted by due date. It shows book title,
authors, ISBN, member name, member code, issue date, due date, status, current
fine. `getDueStatus` returns overdue, due today, due in N days. `returnBook`
checks current user, validates `issue_id`, calls RPC `return_book`, maps
already-returned, missing loan, session, and general errors, revalidates
`/issues`, `/dashboard`, `/overdue`, `/books`, `/members`, and redirects back
to Issue/Return or Overdue. Redirect `return_to` is allowlisted. Success says
fine collected if `fine_amount > 0`; otherwise says no fine. `formatMoney`
uses `৳` and two decimal places. `formatDate` outputs `DD MMM YYYY`.

### Overdue

`getOverdueDesk` reads active loans with `due_date < current_date`, ordered by
`due_date`. `current_fine = max(0, -days_until_due) * 5`. `totalFine` sums
current fines. `affectedMembers` counts unique member IDs. `oldestDaysLate`
finds maximum days late. `getOverdueCount` supplies sidebar badge. Overdue
return uses same `return_book`; no separate payment operation exists.

### Shared request date

`getRequestDate()` awaits Next.js `io()` and returns today's UTC date in
`YYYY-MM-DD`. `toActiveIssue` calculates whole UTC days. PostgreSQL uses
`current_date`. Project documentation says deployment timezone is treated as
UTC for "today"; a library needing local-calendar dates must change this
carefully in both PostgreSQL and app code.

## 4.4 `issue_book` database function in plain language

`issue_book` receives a book UUID and member UUID. It first checks that a
Supabase Auth user is signed in. It finds and locks the book row so another
request cannot change copy count at the same time. It finds and locks the
member row so two requests cannot both pass the active-loan check. If either
record is missing it stops. It counts that member's loans where `return_date`
is null. If the member already has 3 it stops. If no copy is available it stops.
It inserts one `issues` row. `issue_date` is today. `due_date` is today plus 14
days. `return_date` remains null. `fine_amount` starts at 0. It subtracts one
from `books.available_copies`. If any check fails, PostgreSQL rolls back the
whole transaction; no loan is created and no copy count changes. It returns the
new loan row.

## 4.5 `return_book` database function in plain language

`return_book` receives a loan UUID. It checks login. It finds and locks that
loan. If it does not exist it stops. If `return_date` is already set it stops,
which prevents returning twice or restoring two copies. It calculates full
calendar days after `due_date`, not before it. `D = max(0, current_date -
due_date)`. It calculates `fine_amount = D * 5`. It sets `return_date` to
today. It adds one to the book's `available_copies`. All checks and writes are
in one transaction. It returns the updated loan. Payment of the fine is not
implemented.

## 4.6 Copy-count trigger in plain language

Migration `002` adds `sync_available_copies`. When `total_copies` is updated,
the trigger calculates copies currently on loan: `old.total_copies -
old.available_copies`. If `new.total_copies` is lower than that number it
rejects the update. If total changed, it sets `available_copies =
new.total_copies - active_copies`. It does not change availability when some
other column is updated. This preserves active loans while adjusting spare
copies. A total of 3 with 1 active loan leaves 2 available; reducing total
from 3 to 1 with 1 active loan is allowed, but reducing it to 0 is not.

## 4.7 Short code and SQL excerpts

### Server action calls `issue_book`

From `lib/actions/issues.ts`. It does not update `available_copies` in
JavaScript; PostgreSQL performs both writes atomically.

```ts
const { data, error } = await supabase.rpc("issue_book", {
  p_book_id: bookId,
  p_member_id: memberId,
});

if (error) {
  return issueError(error);
}
```

**Explanation.** `bookId` and `member_id`-style UUID checks happen before this
call in server code. `supabase.rpc` calls a PostgreSQL function. `issueError`
converts known database messages into field or form errors. Success revalidation
happens after a successful RPC response.

### Server action calls `return_book`

```ts
const { data, error } = await supabase.rpc("return_book", {
  p_issue_id: issueId,
});

if (error) {
  return returnError(error.message);
}

const issue = (Array.isArray(data) ? data[0] : data) as IssueRow | null;
const fine = Number(issue?.fine_amount ?? 0);
```

**Explanation.** `issueId` was checked with `isUuid`. The final `fine_amount`
comes from PostgreSQL. The app shows `formatMoney(fine)` only when `fine > 0`.

### SQL return calculation

From `supabase/migrations/001_schema.sql`, shortened only by removing unrelated
lines. `greatest(0, ...)` prevents negative fines.

```sql
v_fine := greatest(0, current_date - v_issue.due_date) * 5;

update public.issues
   set return_date = current_date,
       fine_amount = v_fine
 where id = p_issue_id
returning * into v_issue;

update public.books
   set available_copies = available_copies + 1
 where id = v_issue.book_id;
```

**Explanation.** `v_fine` is `numeric`. `current_date - due_date` is a number
of calendar days in PostgreSQL. `returning * into v_issue` returns updated
loan. The second update restores one copy. Both updates are in the same
function transaction.

### SQL issue checks and insert

```sql
if v_active_loans >= 3 then
  raise exception 'This member already has 3 active loans.'
    using errcode = 'P0001';
end if;

if v_book.available_copies <= 0 then
  raise exception 'No copies available for this book.'
    using errcode = 'P0001';
end if;

insert into public.issues (book_id, member_id, issue_date, due_date)
values (p_book_id, p_member_id, current_date, current_date + 14)
returning * into v_issue;
```

**Explanation.** `v_book` was loaded with `FOR UPDATE`. `v_active_loans` was
counted for loans where `return_date is null`. `due_date` is exactly 14 days
after `issue_date`. The copy decrement follows inside the same transaction.

### Book create insert

```ts
await supabase.from("books").insert({
  title: values.title,
  author: values.author,
  isbn: values.isbn,
  category: values.category,
  total_copies: values.totalCopies,
  available_copies: values.totalCopies,
});
```

**Explanation.** On creation, available copies equal total copies. No `id` is
sent; PostgreSQL generates it. No `created_at` is sent; PostgreSQL applies its
default.

## 4.8 Screenshots

The following screenshots are required. All nine real PNG files listed are
present under `report/screenshots/` and are embedded. Existing screenshots must
still be checked for private data, accuracy, and readability. A local OCR scan
found sample contact details but no key-like secret; it did not replace careful
visual review. That scan also suggests `return-book-with-fine.png` currently
shows a `Book returned on time. No fine.` message rather than a `Fine collected`
message; `[TODO: replace return-book-with-fine.png with an actual late-return
fine screenshot.]` Full checklist is in `report/screenshots/NEEDED.md`.

![Figure 4.1: Login screenshot](../screenshots/login.png)

**Figure 4.1: Login screenshot.** Filename `report/screenshots/login.png`.

![Figure 4.2: Dashboard screenshot](../screenshots/dashboard.png)

**Figure 4.2: Dashboard screenshot.** Filename `report/screenshots/dashboard.png`.

![Figure 4.3: Books list screenshot](../screenshots/books-list.png)

**Figure 4.3: Books list screenshot.** Filename `report/screenshots/books-list.png`.

![Figure 4.4: Add book screenshot](../screenshots/add-book.png)

**Figure 4.4: Add book screenshot.** Filename `report/screenshots/add-book.png`.

![Figure 4.5: Members screenshot](../screenshots/members.png)

**Figure 4.5: Members screenshot.** Filename `report/screenshots/members.png`.

![Figure 4.6: Issue book screenshot](../screenshots/issue-book.png)

**Figure 4.6: Issue book screenshot.** Filename `report/screenshots/issue-book.png`.

![Figure 4.7: Return book with fine screenshot](../screenshots/return-book-with-fine.png)

**Figure 4.7: Return book with fine screenshot.** Filename
`report/screenshots/return-book-with-fine.png`.

![Figure 4.8: Overdue list screenshot](../screenshots/overdue-list.png)

**Figure 4.8: Overdue list screenshot.** Filename
`report/screenshots/overdue-list.png`.

![Figure 4.9: Mobile view screenshot](../screenshots/mobile-view.png)

**Figure 4.9: Mobile view screenshot.** Filename
`report/screenshots/mobile-view.png`.

Do not insert fabricated screenshots. Use test or sample data only after checking
that no real member details or secrets appear. Crop status bars and browser
passwords. Use simple captions. Render the document again after adding files.

## 4.9 Deployment on Supabase and Vercel

### Supabase database setup

1. Create a Supabase project. Wait until it is ready.
2. Open **SQL Editor → New query**.
3. Paste full `supabase/migrations/001_schema.sql`; run it. On a fresh project
   only. Confirm `books`, `members`, `issues`, constraints, indexes, RLS,
   `issue_book`, `return_book` are created.
4. Open a new query; paste `supabase/migrations/002_book_copies.sql`; run it.
   On an existing project where `001` already ran, run only `002`, if not already
   applied. `002` is safe to re-run. Do not re-run `001` on existing tables.
5. Optional test/demo only: run `supabase/seed.sql`. It `truncate`s and replaces
   `issues`, `members`, `books`. Never run it on real/live data unless intended
   to erase it. It inserts documented sample records; no secrets.
6. Find project URL and public key in **Project Settings → API**. Supabase names
   public key `anon public` or `publishable`. Use one key variable.
7. **Authentication → Users → Add user → Create new user.** Create confirmed
   librarian account. Store credentials safely; do not print them in report.
8. **Authentication → Providers → Email.** Disable public sign-up or "Allow new
   users to sign up"; save.

### Local environment

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co

# Older Supabase dashboard name:
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-public-key

# OR newer name, instead of anon key:
# NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-public-key
```

Project URL is base `https://....supabase.co`, not `/rest/v1`. Never add
`SUPABASE_SERVICE_ROLE_KEY`. No XAMPP, MySQL, SQLite, PHP, or local database is
required.

### Vercel

1. Push repository to Git hosting; import it in Vercel; choose Next.js; use
   default build output and build commands.
2. Add `NEXT_PUBLIC_SUPABASE_URL`.
3. Add `NEXT_PUBLIC_SUPABASE_ANON_KEY` or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`,
   not both, in **Project → Settings → Environment Variables**. Add to required
   Production/Preview/Development environments. No secrets in repository.
4. Confirm Supabase `001`, then `002`, applied to production database.
5. Deploy; redeploy after environment changes when needed.
6. Open production `/login`; sign in; check Dashboard, Books, Members,
   Issue/Return, Overdue; test a disposable record in a test project; verify
   signed-out `/dashboard` redirects to `/login`. Since production site is live,
   verify which Supabase project it uses and avoid test writes on real data.

### Source control

Conventional commits are used in repository history (`feat:`, `fix:`, `docs:`,
`chore:`). This report adds documentation commits only. Do not push report
commits unless separately requested. `.env.local`, secrets, Vercel environment
values, Supabase keys, private member data, and generated logs containing secrets
must not be committed.
