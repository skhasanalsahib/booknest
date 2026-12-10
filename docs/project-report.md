# BookNest — Project Report

**Project name:** BookNest  
**Project type:** Web-based Library Management Information System (LMIS)  
**Domain:** Small university library  
**Database:** Supabase PostgreSQL  
**Frontend and backend:** Next.js 16.5 + React 19 + TypeScript  
**Deployment:** Vercel + Supabase  

---

## 1. Short project description

BookNest is a responsive web application for one librarian. It replaces scattered
records with a live catalogue, member directory, loan register, return desk,
overdue list, and dashboard. The librarian can add and edit books and members,
issue available copies, return books, see overdue loans, calculate late fines,
and inspect collection health.

The application uses **Supabase PostgreSQL** as its real persistent database.
Important rules are not implemented only in buttons or forms; Postgres constraints,
foreign keys, transactions, triggers, Row Level Security (RLS), and SQL functions
help keep the data correct. BookNest is deployed as a Next.js application on
Vercel, with database and authentication hosted by Supabase.

---

## 2. Problem statement

A small university library needs an organized way to know:

- which books exist;
- how many physical copies exist;
- which copies are currently issued;
- which copies are available;
- which member borrowed which book;
- when a loan was issued;
- when it is due;
- whether it has been returned;
- whether it is overdue;
- how much late fine applies;
- which books and members are safe to remove.

BookNest stores that information in one system. The librarian no longer needs to
manually subtract available copies, remember the 14-day rule, count active loans,
or recalculate late fines. The database checks the important rules and updates
related records atomically.

---

## 3. Objectives

1. Provide a clear librarian dashboard with live counts and useful next actions.
2. Manage a book catalogue, including title, authors, ISBN, category, and copy counts.
3. Manage member details and unique member codes.
4. Support issuing one available copy to an eligible member.
5. Set every new loan due 14 days after issue.
6. Record returns and restore available copies.
7. Calculate a 5 Tk per late day fine.
8. Show overdue loans, days late, affected members, and outstanding fine.
9. Prevent invalid data, double returns, over-issuing, negative copy counts,
   duplicate identifiers, and inconsistent available-copy counts.
10. Protect records with Supabase Auth and RLS.
11. Keep the UI responsive, accessible, readable, and useful in empty/loading/error states.
12. Make the project easy to explain, test, run, and deploy.

---

## 4. Scope

### Included

- Librarian login and logout.
- Protected authenticated routes.
- Dashboard with total books, issued loans, overdue loans, members, quick actions,
  overdue attention, recent active loans, collection health, and first-run guidance.
- Book listing, search, create, edit, delete guard, copy tracking, and multiple authors.
- Member listing, search, create, edit, delete guard, and unique member codes.
- Issue Book / Return Book desk.
- Active-loan list and return actions.
- Overdue list and inline return.
- Success, error, empty, and loading states.
- Supabase schema, constraints, indexes, RLS, SQL functions, trigger, and optional seed data.
- Vercel deployment instructions.
- Requirements, architecture, database, setup, test-case, and project documentation.

### Not included

- Member self-service or member login.
- Public sign-up for librarians.
- Multiple librarians or roles.
- Multiple library branches.
- Book reservations, waitlists, or renewals.
- Payment processing for fines.
- Barcode scanning.
- Email or SMS notifications.
- Report exports or printed report generation.
- Pagination for a very large catalogue.
- Physical copy-level tracking; `total_copies` and `available_copies` count copies,
  but individual copies are not separate database rows.
- Separate author records; multiple authors are stored as one comma-separated
  display string.

---

## 5. Users

| User | Access |
| --- | --- |
| **Librarian** | The only human application user. Signs in with email/password and manages all records. |
| **Library member** | A record in the `members` table. The member does not get an account or app login. |
| **Anonymous visitor** | Can reach the login page but cannot read or modify library data. Protected pages redirect to `/login`. |
| **Supabase Auth** | Stores and verifies the librarian account and session. |
| **Supabase Postgres** | Stores data and enforces business rules. |

There are no member accounts, public sign-up, or member-facing loan history pages.
“Member name” and “member ID” inside BookNest refer to library records, not login
accounts. Internally, `members.id` is a UUID; the human-readable library identifier
is `members.member_code`, such as `BN-2026-001`.

---

## 6. Functional features

### 6.1 Authentication

- `/login` accepts librarian email and password.
- Successful sign-in creates a Supabase session in cookies and redirects to `/dashboard`.
- Logout clears the session and returns to `/login`.
- Unauthenticated requests to protected pages redirect to `/login`.
- Signed-in users opening `/login` redirect to `/dashboard`.
- Public self-registration should remain disabled in Supabase.
- `proxy.ts` refreshes the session and performs an optimistic route check.
- Server Components and Server Actions check the current user again; the proxy
  redirect alone is not considered sufficient authorization.
- Server-side validation supplements browser validation.

### 6.2 Dashboard

The authenticated `/dashboard` shows:

- **Total Books:** total copy count across the catalogue.
- **Books Issued:** number of active loans.
- **Overdue Books:** number of active loans whose due date is before today.
- **Total Members:** number of registered library members.
- **Quick Actions:** issue a book, return a book, add a book, add a member.
- **Needs Attention:** up to 3 oldest overdue loans, member/book details, days
  late, current fine, plus an all-clear state.
- **Collection Health:** available and issued copy totals plus per-category
  availability; an empty-category state is handled.
- **Recent Loans:** latest active loans, due dates, members, book titles, and status.
- **First-Run Setup:** shown for an empty library with links to add a book/member
  and instructions for optional sample data.
- **Loading:** skeleton screens while request-time data loads.
- **Errors:** friendly error state with a retry action.

### 6.3 Books

- List title, author(s), ISBN, category, available/total copies, created information
  where shown by the app, and actions.
- Search by title, author, ISBN, or category using `/books?q=...`.
- Add a book.
- Edit title, authors, ISBN, category, and total copies.
- Normalize surrounding whitespace, ISBN spaces/hyphens, ISBN letters, and author
  spacing.
- Accept ISBN-10 or ISBN-13 formats. Database requires uniqueness and non-blank
  values; application validation checks the basic format.
- Multiple authors are entered as a comma-separated list, for example
  `Andrew Hunt, David Thomas`. Up to 10 authors are accepted; names are trimmed
  and rejoined. A single author remains supported.
- Unique ISBN. Hyphen/space-normalized ISBN input is converted before saving.
- Required title/category, length checks, and positive integer copy limits.
- Total copies may be raised; `available_copies` adjusts while preserving active
  loans. Total copies cannot be lowered below currently issued copies.
- New books start with `available_copies = total_copies`.
- Delete only when there is no loan history. Any historical loan, active or
  returned, blocks deletion because foreign keys use `ON DELETE RESTRICT`.
- Success and clear field/general errors are shown.

### 6.4 Members

- List member name, member code, email, phone, created information where shown,
  and actions.
- Search by name, member code, email, or phone.
- Add member.
- Edit name, member code, email, phone.
- Member codes are trimmed and uppercased; valid codes contain 2–20 letters,
  numbers, or hyphens.
- Unique member code.
- Email is trimmed, lowercased, length-checked, and format-checked in the server
  action; Postgres checks a basic `@` shape.
- Phone is required and checked for a safe phone-like format; length is checked.
- Name length, required fields, and unique-code conflicts are handled.
- Delete only when there is no loan history. Active or returned loans both block
  deletion because loan history must remain reliable.
- Member codes such as `BN-2026-001` are unrelated to the internal UUID `id`;
  internal IDs are generated automatically.

### 6.5 Issue book

`/issues?mode=issue` allows the librarian to:

1. Choose a book with at least one available copy.
2. Choose a member with fewer than 3 active loans.
3. Submit the internal book UUID and member UUID to the server action.
4. Have Postgres validate that the book and member exist.
5. Have Postgres re-check availability, member loan limit, and authentication.
6. Create a loan with `issue_date = current_date`.
7. Set `due_date = issue_date + 14`.
8. Set initial `fine_amount = 0`.
9. Set `return_date = null`, meaning the loan is active.
10. Decrease `available_copies` by exactly one.
11. Revalidate Books, Members, Issue/Return, Dashboard, and related screens.
12. Show success and the automatic due date.

Conditions that block issuing:

- no available copies;
- member already has 3 active loans;
- invalid or missing book/member ID;
- book or member no longer exists;
- session expired;
- database rule violation.

Unavailable books are not offered in the normal issue picker; full members are
disabled. The Postgres function remains the final authority even if a request is
forced.

### 6.6 Return book

`/issues?mode=return`, `/overdue`, and inline return actions allow returning an
active loan. The `return_book` SQL function:

1. Finds and locks the loan row.
2. Rejects a missing loan.
3. Rejects a loan that has already been returned.
4. Sets `return_date = current_date`.
5. Computes `fine_amount = greatest(0, current_date - due_date) * 5`.
6. Stores final fine in `numeric(10,2)`.
7. Increases `available_copies` for that book by one.
8. Revalidates Dashboard, Books, Members, Issue/Return, and Overdue.
9. Returns success with the collected fine.

### 6.7 Overdue

`/overdue` shows active loans where `due_date < current_date`, ordered oldest due
date first. It excludes returned loans and loans due today. Each row shows:

- book title;
- author;
- ISBN where shown;
- member name;
- member code;
- member contact information where shown;
- issue date;
- due date;
- days late;
- current fine;
- return action.

Summary cards show overdue count, outstanding fine, affected members, and oldest
overdue loan. Current fine for an active loan is calculated as
`max(0, today - due_date) × 5 Tk`. When a late loan is returned, `fine_amount`
stores the final amount. Empty overdue state shows an all-clear message.

---

## 7. Business rules

These are the project’s source-of-truth rules; supporting details are in
`docs/requirements.md`, `docs/database.md`, `supabase/migrations/001_schema.sql`,
and `supabase/migrations/002_book_copies.sql`.

| Rule | Enforcement |
| --- | --- |
| Loan period is 14 days. `due_date = issue_date + 14`. | Postgres check constraint; `issue_book`. |
| Late fine is **5 Tk per full late day**. | `return_book`; active-loan display calculation. |
| On-time return has `fine_amount = 0`. | `return_book`. |
| Due today is not overdue and current fine is zero. | Overdue query uses `due_date < current_date`; fine formula uses `greatest(0, ...)`. |
| Late return has fine `n × 5 Tk`, where `n` is full days after due date. | `return_book`. |
| Member may have at most **3 active loans**. | `issue_book` count check; row lock prevents concurrent bypass. |
| An active loan has `return_date is null`. | Schema semantics; queries. |
| A returned loan has `return_date` set. | `return_book`. |
| Book cannot be issued when `available_copies = 0`. | `issue_book`. |
| Issuing subtracts exactly one available copy. | `issue_book`. |
| Returning adds exactly one available copy. | `return_book`. |
| `available_copies >= 0`. | Postgres check constraint. |
| `available_copies <= total_copies`. | Postgres check constraint; trigger. |
| `total_copies >= 0`. | Postgres check constraint. In add-book app validation currently requires at least 1. |
| Total copies cannot be lowered below active issued copies. | `sync_available_copies` trigger. |
| Changing total copies preserves active loans and adjusts available count correctly. | `sync_available_copies`. |
| No double return. | `return_book` checks `return_date`. |
| Book title, author, ISBN, category are non-blank. | Postgres checks; application validation. |
| ISBN is unique. | `books.isbn UNIQUE`; app shows conflict. |
| Application-validated ISBN format is ISBN-10 or ISBN-13. | Server action. |
| Member code is non-blank and unique. | Postgres check + unique; app normalization. |
| Member name, email, phone are required in application. | Server action; Postgres checks basic non-blank/shape. |
| Book/member with any loan history cannot be deleted. | Foreign keys `ON DELETE RESTRICT`. |
| One book can appear in many loans. | `issues.book_id` foreign key. |
| One member can borrow many books over time. | `issues.member_id` foreign key. |
| One loan belongs to exactly one book and one member. | Non-null foreign keys. |
| Book may have one or more authors. | `books.author` comma-separated display string; max 10 in app. |
| Currency is **Tk** / `৳`. | Display formatting. |
| Currency amounts are exact, not binary floating point in Postgres. | `numeric(10,2)`. |
| Display dates as **DD MMM YYYY**. | `lib/format.ts`. |
| Calendar fields are SQL `date`, not timestamps. | Schema. |
| Internal IDs are UUIDs generated by `gen_random_uuid()`. | Schema; `pgcrypto`. |
| Issue/return operations are **atomic transactions**. | Postgres functions; no multi-step UI writes. |
| Concurrent issues cannot overdraw copies or exceed member loans. | `FOR UPDATE` locking on book/member/loan rows. |
| Only authenticated librarian can access data. | RLS + server checks + route protection. |
| Only authenticated users can execute `issue_book` / `return_book`. | `REVOKE` + `GRANT`; function auth check. |
| No service-role key is used. | Security model. |
| Dates are calculated in Postgres using `current_date`. | SQL functions. |

### “Today” and deployment timezone

The project documentation treats “today” consistently with Postgres `current_date`
and assumes UTC for deployment unless a team changes it explicitly. Display
formatting does not invent a separate local-timezone loan rule. A production team
that needs local-calendar dates must configure timezone rules consistently in
Supabase and application code.

### Fine terminology

- `fine_amount` on a **returned** loan is the final stored fine.
- `current_fine` on an **active** loan is the fine that would be due if returned
  today. It is not yet written to `fine_amount`.
- `fine_amount` starts at `0` when a loan is issued.
- A returned loan with `fine_amount > 0` represents a late return with a recorded
  fine; it does not mean payment was collected. Payment processing is out of scope.

---

## 8. Architecture

### 8.1 High-level diagram

```mermaid
flowchart LR
    Librarian[Librarian browser] -->|HTTPS| Vercel[Vercel<br/>Next.js 16 App Router]
    Vercel -->|session checks / refresh| Auth[Supabase Auth]
    Vercel -->|Server Components| Data[lib/data queries]
    Vercel -->|Server Actions| Actions[lib/actions mutations]
    Data --> DB[(Supabase Postgres)]
    Actions --> DB
    DB -->|RLS + constraints + functions + triggers| DB
    Vercel -->|public key + user session, never service role| Auth
    Vercel -->|public key + user session, never service role| DB
```

### 8.2 Rendering and request flow

BookNest uses **Next.js App Router**.

- Server Components read data.
- Presentational components receive data and render it.
- Client Components are used for forms and interactive controls.
- Server Actions handle login/logout, book/member changes, issue/return, and deletes.
- `lib/data/` contains database/auth reads.
- `lib/actions/` contains server-side mutations and validation.
- `lib/supabase/` creates browser, server, and proxy Supabase clients.
- `lib/supabase/server.ts` creates a fresh SSR client per request using request
  cookies and the public key.
- `proxy.ts` refreshes Supabase session cookies, protects routes, and redirects
  signed-in users away from login.
- `app/(app)/layout.tsx` protects authenticated pages and renders the app shell.
- `app/(app)` groups protected routes without adding `(app)` to the URL.
- Request-time reads are placed inside Suspense because Next.js Cache Components
  is enabled.
- Successful mutations revalidate affected paths; many mutations redirect with
  query-string success flash messages. Query flash messages control display only,
  not authorization.

### 8.3 Login flow

```mermaid
sequenceDiagram
    participant B as Librarian browser
    participant P as proxy.ts
    participant SA as login Server Action
    participant A as Supabase Auth
    participant D as Dashboard

    B->>P: Request /dashboard
    P->>A: Check session cookies
    P-->>B: Redirect /login when no session
    B->>SA: Email + password
    SA->>A: signInWithPassword
    A-->>SA: Session cookies
    SA-->>D: Redirect /dashboard
    D->>D: Re-check user and read live data
```

### 8.4 Issue Book flow

```mermaid
sequenceDiagram
    participant L as Librarian UI
    participant SA as issueBook Server Action
    participant F as Postgres issue_book()
    participant T as books + issues

    L->>SA: book_id + member_id
    SA->>SA: Check current user and UUIDs
    SA->>F: rpc issue_book
    F->>F: Require auth.uid()
    F->>T: Lock book + member
    F->>F: Check active loans + available copies
    F->>T: Insert loan; due_date = issue_date + 14
    F->>T: available_copies = available_copies - 1
    F-->>SA: New loan
    SA->>L: Success + due date
```

Checks, loan insertion, and copy decrement occur in one transaction. A failed
request leaves no partial loan or copy change.

### 8.5 Return Book flow

```mermaid
sequenceDiagram
    participant L as Librarian UI
    participant SA as returnBook Server Action
    participant F as Postgres return_book()
    participant T as books + issues

    L->>SA: issue_id
    SA->>SA: Check current user + UUID
    SA->>F: rpc return_book
    F->>F: Require auth.uid()
    F->>T: Lock loan
    F->>F: Reject already returned
    F->>F: Compute max(0, today - due_date) * 5
    F->>T: Set return_date + fine_amount
    F->>T: available_copies = available_copies + 1
    F-->>SA: Returned loan + fine
    SA->>L: Success + fine
```

### 8.6 Folder structure

```txt
app/
  layout.tsx                  root HTML, fonts, metadata
  login/                      public login page + form
  (app)/
    layout.tsx                protected shell + current user + overdue read
    dashboard/page.tsx        library overview
    books/page.tsx            catalogue + search
    books/new/page.tsx        add book
    books/[id]/edit/page.tsx  edit book
    members/page.tsx          member directory + search
    members/new/page.tsx      add member
    members/[id]/edit/page.tsx edit member
    issues/page.tsx           issue + return desk
    overdue/page.tsx          overdue loans + summary + inline return
    error.tsx                 recovery screen
components/
  layout/                     sidebar, header, responsive app shell, logout
  dashboard/                  cards, quick actions, health, attention, recent loans
  books/                      book form/list/search/delete
  members/                    member form/list/search/delete
  issues/                     issue form/active loans/return controls
  overdue/                    summary + skeleton
  ui/                         button/card/badge/field/notice/empty/skeleton
lib/
  actions/                    server actions
  data/                       Supabase reads + shared query logic
  supabase/                   clients + environment config
  format.ts                   date + money + member helpers
  validation.ts               shared validation
  types.ts                    shared TypeScript types
supabase/
  migrations/001_schema.sql   tables + constraints + indexes + RLS + SQL functions
  migrations/002_book_copies.sql total-copy trigger
  seed.sql                    optional demo reset + sample data
docs/
  requirements.md
  architecture.md
  database.md
  setup.md
  test-cases.md
  project-report.md
proxy.ts                      session refresh + route guard
```

### 8.7 Technology stack

| Layer | Technology | Reason |
| --- | --- | --- |
| Framework | Next.js 16.5 | Full-stack React framework; App Router; Server Components; Server Actions. |
| UI runtime | React 19 | Components and forms. |
| Language | TypeScript | Types shared across app; safer refactoring. |
| Styling | Tailwind CSS 4 + project theme tokens | Responsive styling without scattered raw colors. |
| Icons | `lucide-react` | Consistent outline icons; decorative icons hidden from assistive tech. |
| Database | Supabase PostgreSQL | Real persistent relational database; constraints; transactions; triggers; RLS. |
| Authentication | Supabase Auth | Librarian email/password sessions. |
| Supabase clients | `@supabase/ssr`, `@supabase/supabase-js` | Cookie-aware SSR + Supabase APIs/RPC. |
| Hosting | Vercel | Next.js production deployment. |
| Package manager | npm | `package.json`, `package-lock.json`, `npm run ...`. |
| Linting | ESLint + `eslint-config-next` | Code quality checks. |
| Typecheck | TypeScript | `npx tsc --noEmit`. |
| Build | Next.js production build | `npm run build`. |

---

## 9. Database design

### 9.1 Database platform clarification

**BookNest uses PostgreSQL, accessed through Supabase. It does not use SQLite.  
BookNest does not use MySQL. XAMPP is not needed.**

Supabase is a hosted database/auth platform; its PostgreSQL database already stores
the project. The live Vercel site can remain connected to the live Supabase
project. Installing XAMPP would create a separate local environment and would not
automatically convert or connect BookNest’s Supabase tables.

XAMPP normally supplies a local web server, MariaDB/MySQL, and PHP. That does not
match this Next.js + Supabase + PostgreSQL application. Running XAMPP beside the
site changes nothing unless the application is rewritten to use it.

The relevant Supabase environment variables are:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-public-anon-key
# OR, on newer Supabase dashboards:
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-public-publishable-key
```

Set only one key variable. `NEXT_PUBLIC_*` means it can reach the browser; Supabase
RLS protects data. **Never add `SUPABASE_SERVICE_ROLE_KEY` or any other secret.**

### 9.2 Schema overview

```mermaid
erDiagram
    BOOKS ||--o{ ISSUES : "is loaned in"
    MEMBERS ||--o{ ISSUES : "borrows"

    BOOKS {
        uuid id PK
        text title
        text author
        text isbn UK
        text category
        integer total_copies
        integer available_copies
        timestamptz created_at
    }

    MEMBERS {
        uuid id PK
        text member_code UK
        text name
        text email
        text phone
        timestamptz created_at
    }

    ISSUES {
        uuid id PK
        uuid book_id FK
        uuid member_id FK
        date issue_date
        date due_date
        date return_date
        numeric fine_amount
    }
```

All application tables are in the `public` schema. Primary keys are UUIDs.
Money uses `numeric(10,2)`. Calendar fields use `date`; audit creation timestamps
use `timestamptz`.

### 9.3 `books`

| Column | Type | Required | Meaning / constraints |
| --- | --- | --- | --- |
| `id` | `uuid` | yes | Primary key; generated with `gen_random_uuid()`. |
| `title` | `text` | yes | Book title; cannot be blank. |
| `author` | `text` | yes | One or more authors; comma-separated display string; cannot be blank. |
| `isbn` | `text` | yes | Unique; cannot be blank. App validates ISBN-10/ISBN-13 format. |
| `category` | `text` | yes | Category; cannot be blank. |
| `total_copies` | `integer` | yes | Total physical copies; `>= 0`; app add-book validation currently requires at least 1. |
| `available_copies` | `integer` | yes | Currently available copies; `0 <= available_copies <= total_copies`. |
| `created_at` | `timestamptz` | yes | Defaults to `now()`. |

### 9.4 `members`

| Column | Type | Required | Meaning / constraints |
| --- | --- | --- | --- |
| `id` | `uuid` | yes | Primary key; generated UUID. |
| `member_code` | `text` | yes | Unique human-readable library code; cannot be blank; app restricts format. |
| `name` | `text` | yes | Member name; cannot be blank. |
| `email` | `text` | yes | Email contact; app requires valid email; DB checks basic `@` shape; not unique. |
| `phone` | `text` | yes | Phone contact; cannot be blank; app checks safe format. |
| `created_at` | `timestamptz` | yes | Defaults to `now()`. |

Only `member_code` is the library identifier. Email does not have to be unique.

### 9.5 `issues`

| Column | Type | Required | Meaning / constraints |
| --- | --- | --- | --- |
| `id` | `uuid` | yes | Primary key; generated UUID. |
| `book_id` | `uuid` | yes | FK → `books.id`; `ON DELETE RESTRICT`. |
| `member_id` | `uuid` | yes | FK → `members.id`; `ON DELETE RESTRICT`. |
| `issue_date` | `date` | yes | Defaults `current_date`. |
| `due_date` | `date` | yes | Defaults `current_date + 14`; must equal `issue_date + 14`. |
| `return_date` | `date` | no | `null` means active; returned loans have a return date; cannot precede issue date. |
| `fine_amount` | `numeric(10,2)` | yes | Defaults `0`; cannot be negative; final/late fine for returned loans. |

### 9.6 Indexes

- `issues_book_id_idx` on `issues.book_id`.
- `issues_member_id_idx` on `issues.member_id`.
- `issues_return_date_idx` on `issues.return_date`.
- `issues_due_date_active_idx` partial index on `issues.due_date`
  `WHERE return_date IS NULL`.
- Unique indexes are created for `books.isbn` and `members.member_code`.
- Foreign-key indexes support joins and delete checks; partial active-due index
  supports overdue checks.

### 9.7 SQL functions

#### `issue_book(p_book_id uuid, p_member_id uuid) returns public.issues`

- `language plpgsql`, `security invoker`, safe `search_path`.
- Requires `auth.uid() is not null`.
- Locks matching `books` row `FOR UPDATE`.
- Locks matching `members` row `FOR UPDATE`.
- Rejects missing book/member.
- Counts member loans where `return_date is null`.
- Rejects when active count `>= 3`.
- Rejects when `available_copies <= 0`.
- Inserts loan with `issue_date=current_date`, `due_date=current_date + 14`.
- Decrements `available_copies`.
- Returns new issue.
- Entire operation is atomic.

#### `return_book(p_issue_id uuid) returns public.issues`

- `language plpgsql`, `security invoker`, safe `search_path`.
- Requires `auth.uid() is not null`.
- Finds issue `FOR UPDATE`.
- Rejects missing issue.
- Rejects already returned loan.
- Computes `fine_amount = greatest(0, current_date - due_date) * 5`.
- Sets `return_date=current_date`.
- Increments `available_copies`.
- Returns updated issue.
- Entire operation is atomic.

#### `sync_available_copies()` trigger

- Migration `002_book_copies.sql`.
- `BEFORE UPDATE OF total_copies ON public.books`.
- Calculates currently active copies as `old.total_copies - old.available_copies`.
- Rejects a new total lower than active copies.
- When total changes, sets `new.available_copies = new.total_copies - active_copies`.
- Leaves issue/return updates to `available_copies` unaffected because trigger
  fires only for updates of `total_copies`.
- Safe to run migration `002` again; it drops/recreates only this trigger.

### 9.8 Row Level Security

RLS is enabled on `books`, `members`, and `issues`. One `FOR ALL` policy per table
allows **authenticated** users full read/write access when `using (true)` and
`with check (true)`. Anonymous users get no access. This matches a single-librarian
project; it is not per-member privacy or role separation. The Postgres checks,
foreign keys, uniqueness, locking, and transaction functions still apply to
authenticated users.

- `issue_book` and `return_book` execution is revoked from `public`; execute is
  granted to `authenticated`.
- Functions run `security invoker`, so caller RLS still applies.
- Supabase service-role access could bypass RLS, but BookNest never uses it.
- Public key + RLS does not mean public reads; RLS removes anonymous reads/writes.
- `proxy.ts` route checks improve user experience; data-layer checks enforce access.
- Unauthenticated RPC/read checks can verify RLS independently.

### 9.9 Sample data

`supabase/seed.sql` is optional development/demo data. It **truncates and replaces
all `issues`, `members`, and `books` rows**. It inserts 20 books with 51 total
copies, 10 members, 8 loans: 5 active (3 overdue, 2 current) and 3 returned; one
returned loan has a late fine. Do not run it on a live library unless intentionally
resetting all data. It should not be run on a project with real member records.
It can contain sample names/contacts only; never replace it with secrets.

---

## 10. Running the project locally

### Prerequisites

- Node.js compatible with Next.js 16; current project scripts use npm.
- A Supabase PostgreSQL project.
- Git.
- **No XAMPP, MySQL server, SQLite file, or PHP.**

### Steps

```bash
git clone <your-repository-url>
cd booknest
npm install
```

Create `.env.local` in repository root. Fill Supabase project URL and **one**
public key:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co

# Older Supabase dashboards:
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key

# OR newer Supabase dashboards, instead of the anon line:
# NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

### Database migration

**Fresh Supabase project:**

1. Open **SQL Editor → New query**.
2. Paste and run full `supabase/migrations/001_schema.sql`.
3. Open a new query; paste and run `supabase/migrations/002_book_copies.sql`.
4. Optional: paste and run `supabase/seed.sql` in a separate query.

**Existing project where migration `001` already ran:**

- Run only `supabase/migrations/002_book_copies.sql`, if it has not already run.
- `002` is safe to re-run.
- Do not re-run `001` over existing tables; `001` uses plain `CREATE TABLE`, not
  `DROP TABLE`, and can fail with “already exists” or partial-setup errors.
- On a live site, verify what is already installed before changing schema; do not
  run `supabase/seed.sql`, because it wipes tables.

### Librarian account

1. Supabase **Authentication → Users → Add user → Create new user**.
2. Enter librarian email/password.
3. Enable auto-confirm if appropriate.
4. Save credentials securely; do not commit them.
5. **Authentication → Providers → Email:** disable public sign-ups / “Allow new
   users to sign up,” depending on Supabase dashboard wording.

### Run

```bash
npm run dev
```

Open `http://localhost:3000`. Sign in with the librarian account.

### Quality checks

```bash
npm run lint
npx tsc --noEmit
npm run build
```

There is no separate `npm test` script in `package.json`. Project testing is
verification plus the scenario checklist in `docs/test-cases.md`, not Jest/Vitest/
Playwright automation unless a team adds it.

---

## 11. Deployment on Vercel

1. Push repository to GitHub/GitLab/Bitbucket or other Vercel-supported Git remote.
2. Import repository in Vercel; select **Next.js**; use default build settings.
3. Add environment variables in **Project → Settings → Environment Variables**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` **or**
     `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
4. Add variables to Production, Preview, and Development as appropriate. Use only
   public Supabase keys; no service-role key.
5. Ensure Supabase `001`, then `002`, are applied to the production database;
   optionally seed **only** a demo project.
6. Create confirmed librarian account; disable public sign-up.
7. Deploy.
8. Open production `/login`, sign in, test Dashboard, Books, Members, Issue/Return,
   Overdue, returns, fines, deletes, search, mobile navigation, and logout.
9. Confirm signed-out `/dashboard` redirects to `/login`.
10. Redeploy after environment-variable changes when needed.

Since the site is already live, **do not switch to XAMPP or replace Supabase just
to produce a report.** The submission can document the existing Supabase +
Vercel architecture.

---

## 12. Validation and testing

### Automated checks run / required

```bash
npm run lint       # ESLint
npx tsc --noEmit   # TypeScript
npm run build      # Next.js production build + generated TypeScript checks
```

Project records indicate `npm run lint`, `npx tsc --noEmit`, `npm run build`,
protected-route redirect checks, anonymous RLS/RPC checks, and unauthenticated
checks have passed; authenticated live testing remains part of final owner
verification unless separately recorded. Supabase migration `002` must still be
applied to any existing database where it has not been run.

### Scenario tests

`docs/test-cases.md` contains scenario-level cases. Examples:

- valid/invalid login; authenticated login redirect; logout.
- dashboard populated/first-run counts.
- 14-day due date; copy decrement; no available copies; max 3 active loans.
- issue/return copy restoration; on-time and late returns; double return blocked.
- invalid book/member IDs; duplicate ISBN; duplicate member code.
- copy-count constraints; total-copy adjustment; total lowered below active loans.
- delete book/member with no history vs with active/returned history.
- multiple authors and author limit.
- member CRUD/search; book CRUD/search.
- Issue/Return tabs; issue success; form guards; return success; empty states.
- overdue filtering/order; current fine totals; inline return.
- date/money formatting; responsive mobile navigation; accessibility basics;
  loading/empty states.

Currently, `docs/test-cases.md` records `Pass` for some checks (including
unauthenticated protection, anonymous RLS/RPC blocking, build/lint) and `Not run`
for scenarios not explicitly recorded. It does not imply that optional seed,
production migration, or authenticated live testing has been reset. Check the
file for exact current statuses rather than claiming every case passed.

### Manual verification checklist for submission

- Live site opens; login works; wrong password shows clear error.
- Required Supabase schema and trigger are applied in production.
- Real data, if any, is intact; optional seed was not run accidentally.
- Add a disposable book/member; issue; return on time or inspect overdue; verify
  copy counts; verify max loans/no-copy/fine logic in a test project.
- Confirm duplicate ISBN/member-code errors.
- Confirm deletion is blocked when loan history exists.
- Confirm overdue fine calculation for a known `n` days late: `n × 5 Tk`.
- Confirm due date is exactly 14 days after issue.
- Confirm active vs returned loan labels; member ID/code/name display.
- Confirm responsive layout at 360 px and keyboard focus.
- Confirm Vercel production environment points at the intended Supabase project.

---

## 13. Security

- Only Supabase **public** key (anon/publishable) is used; never `SUPABASE_SERVICE_ROLE_KEY`.
- `.env.local` is local-only; production secrets/env vars live in Vercel; no keys
  should be committed.
- RLS protects `books`, `members`, `issues`; anonymous users cannot read/write.
- Every protected server read/action checks `getCurrentUser()`.
- `proxy.ts` checks session but does not replace server-side checks.
- Server actions validate input before sending it to Postgres.
- Postgres constraints, triggers, RPC checks, foreign keys, locks, and transactions
  protect integrity.
- Only authenticated librarians can read/write; no member self-service.
- Unique constraints prevent duplicate ISBN/member code.
- Delete restrictions preserve audit/history.
- Passwords are handled by Supabase Auth, not stored in BookNest tables.
- Sample seed data must not include real secrets or private member information.

---

## 14. Limitations

- No member login or self-service.
- No payment collection; `fine_amount` records calculated fine, not payment status.
- No reservations, renewals, waitlists, or loan extensions.
- No notifications, barcode scanning, receipt printing, or exports.
- No multi-branch or multi-librarian roles; all authenticated users currently have
  full access.
- No separate `authors` table; authors are stored as one comma-separated string.
- No individual physical-copy tracking; copy totals are numeric counts.
- No automated Jest/Vitest/Playwright test suite in `package.json`.
- No client-side pagination; intended scale is a small library.
- No automatic conversion from SQLite/MySQL/XAMPP; PostgreSQL/Supabase is required
  without application redesign and data migration.
- No proof from repository alone that production Supabase has all migrations run;
  verify the live project.
- Image/screenshot inspection was not possible from repository files alone.

---

## 15. Viva questions and answers

### Basic project

**What is BookNest?**  
A web-based Library Management Information System for one librarian managing book
copies, members, loans, returns, overdue loans, and late fines.

**What problem does it solve?**  
It removes manual tracking and calculation errors, reduces overdue losses, keeps
catalogue and member records organized, and prevents inconsistent copy/loan data.

**Who uses it?**  
One librarian. Members are managed records, not app users. Anonymous users cannot
access library data.

**What are the main features?**  
Dashboard; Books; Members; Issue/Return; Overdue; authentication; search; copy
tracking; multiple authors; validation; overdue fines; responsive UI; Supabase
schema/RLS; deployment.

### Technology

**Why Next.js?**  
Full-stack React framework with App Router, Server Components, Server Actions,
TypeScript, responsive UI, and straightforward Vercel deployment.

**Why TypeScript?**  
Static types for tables, forms, actions, and shared helpers.

**Why Tailwind CSS?**  
Maintainable responsive styling with shared design tokens.

**Why Supabase?**  
Managed PostgreSQL + Auth with SSR support, RLS, transactions, triggers, and RPC.
It gives a real persistent backend without writing a separate PHP API.

**Is BookNest using SQLite?**  
No. It uses Supabase PostgreSQL.

**Is BookNest using MySQL or XAMPP?**  
No. XAMPP provides a separate local PHP + MariaDB/MySQL + Apache environment; it
would not connect to this app. Switching databases would require rewriting SQL,
auth, RLS, functions, environment, and deployment.

**What database tables exist?**  
`books`, `members`, `issues`.

**What keys/relationships exist?**  
Each table has UUID `id`. `issues.book_id` references `books.id`; `issues.member_id`
references `members.id`. `books.isbn` and `members.member_code` are unique.
`ON DELETE RESTRICT` preserves history. Books↔members are many-to-many over time
through `issues`; one loan belongs to one book and one member.

**What are `id`, `member_code`, and `name`?**  
`id` is an internal UUID. `member_code` is a unique human-readable library code.
`name` is the member’s actual name.

### Database fields

**What are book fields?**  
`id`, `title`, `author`, `isbn`, `category`, `total_copies`, `available_copies`,
`created_at`.

**What are member fields?**  
`id`, `member_code`, `name`, `email`, `phone`, `created_at`.

**What are loan fields?**  
`id`, `book_id`, `member_id`, `issue_date`, `due_date`, `return_date`,
`fine_amount`.

**What does `return_date = null` mean?**  
Active loan. Non-null `return_date` means returned.

**What are `total_copies` and `available_copies`?**  
Total physical copies vs currently unborrowed copies. Constraints require
`0 <= available_copies <= total_copies`. Issue decreases available; return increases
it. Changing total preserves active loans when possible.

**How are multiple authors stored?**  
One `author` text field containing comma-separated names, e.g.
`Andrew Hunt, David Thomas`. There is no separate author table.

### Business logic

**What is the loan period?**  
14 days. `due_date = issue_date + 14`; `due_date` is set automatically.

**What is the fine?**  
5 Tk per full day after due date. No fine on-time. Current fine for active loans
is `max(0, today - due_date) × 5`. Final `fine_amount` is stored when returned.

**What is `fine_amount` vs `current_fine`?**  
`fine_amount` is stored on a loan; `current_fine` is calculated for active display.
Returned loans’ `fine_amount` is final recorded fine. Fine is not proof of payment.

**What is the maximum active loan count?**  
3 per member. A fourth issue is rejected until one active loan is returned.

**Can an unavailable book be issued?**  
No. `available_copies` must be greater than 0. Postgres re-checks under lock.

**Can a book/member with loan history be deleted?**  
No. Foreign keys `ON DELETE RESTRICT`; active or returned loans both preserve
history. Books/members without any loan history can be deleted.

**Can ISBN or member code duplicate?**  
No. Both have unique constraints. Member code is normalized to uppercase in app;
ISBN spaces/hyphens are removed and letters uppercased; format is validated.

**Can a returned loan be returned again?**  
No. `return_book` rejects `return_date is not null`; no copy can be added twice.

**What happens if total copies change?**  
Migration `002` trigger keeps `available_copies` consistent. Total can rise;
available rises by same amount. Total cannot fall below active issued copies.
Available is recomputed from active count when total changes.

**Why are issue/return Postgres functions?**  
Atomicity and correctness. Checks and related updates happen in one transaction;
row locks prevent concurrent over-issuing or inconsistent copy counts. UI-only
multi-step writes would risk partial changes.

### Security

**How does auth work?**  
Supabase Auth verifies email/password and stores session cookies; `@supabase/ssr`
handles SSR; `proxy.ts` refreshes checks; server components/actions re-check
`getCurrentUser()`; login/logout Server Actions call Supabase.

**What is RLS?**  
PostgreSQL Row Level Security filters/checks rows per database role. Here RLS is
enabled on every table; `anonymous` has no policy; `authenticated` can manage all
records. Service-role would bypass RLS and is not used.

**What key belongs in Vercel?**  
Only `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY` or
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Public key plus RLS is safe. No
service-role key, database password for XAMPP/MySQL, or other secrets in repo.

**Are secrets committed?**  
No. `.env.local` is local; `.env.example` has empty placeholders. Production env
vars belong in Vercel.

### Deployment / setup

**How do I run it locally?**  
`npm install`; create `.env.local`; run Supabase `001`, `002`, optional seed; create
librarian; disable public signup; `npm run dev`; open `localhost:3000`.

**How is it deployed?**  
Push repo to Vercel; set Supabase URL + public key; apply `001`, then `002`, in
Supabase; create librarian; disable signup; deploy; test `/login`, dashboard,
modules, logout, and protected redirects.

**What checks should run before submission?**  
`npm run lint`, `npx tsc --noEmit`, `npm run build`, manual scenarios in
`docs/test-cases.md`, live verification against intended Supabase/Vercel project,
confirm `002` is applied, confirm no sample data accidentally truncated real data.

**What if my live site already uses Supabase?**  
Keep it. Verify production env points at intended Supabase project, check schema
migration `002`, don’t install XAMPP, don’t run seed, don’t re-run `001` on
existing tables, and test live signed-in flows.

---

## 16. Supporting documents

- `docs/requirements.md` — purpose, scope, functional/non-functional requirements,
  use cases, out-of-scope items.
- `docs/database.md` — schema, constraints, relationships, SQL functions, RLS,
  trigger, indexes, seed, deletion rules.
- `docs/database-crud-guide.md` — simple Supabase PostgreSQL `SELECT`, `INSERT`,
  `UPDATE`, `DELETE`, safe transactions, BookNest CRUD examples, and viva answers.
- `docs/architecture.md` — system diagram, rendering, folder structure, auth,
  issue/return flows, modules, security, deployment.
- `docs/setup.md` — Supabase + Vercel setup, environment variables, migrations,
  librarian creation, verification, troubleshooting.
- `docs/test-cases.md` — scenario checklist and statuses.
- `README.md` — project overview, quick setup, features, business rules, deployment.
- `supabase/migrations/001_schema.sql` — executable schema.
- `supabase/migrations/002_book_copies.sql` — copy-count trigger.
- `supabase/seed.sql` — destructive optional sample reset/data.

---

## 17. Suggested submission summary

> BookNest is a responsive full-stack Library Management Information System built
> with Next.js 16, React 19, TypeScript, Tailwind CSS, Supabase PostgreSQL, Supabase
> Auth, Vercel, PostgreSQL constraints/triggers/RPCs, and RLS. A librarian can
> manage books (including multiple authors and copy totals), members, issue/return
> loans, track overdue loans, calculate 5 Tk/day fines on returns after a 14-day
> loan period, view dashboard health, and search records. Important rules—unique
> ISBN/member code, maximum 3 active loans, no issue without availability,
> 14-day due date, atomic copy/loan changes, accurate available counts, no double
> return, loan-history deletion protection, and authenticated-only access—are
> enforced in Postgres where possible. The app uses a public key + RLS, no service
> role. The project includes schema/migration SQL, optional seed data, tests/
> scenarios, setup/deployment docs, and lint/typecheck/build verification. It does
> **not** use SQLite, MySQL, XAMPP, PHP, or a separate local database.
