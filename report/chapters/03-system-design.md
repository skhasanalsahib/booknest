# Chapter 3. System design

## 3.1 System architecture

BookNest has three main layers. The browser renders pages and forms. Next.js on
Vercel renders Server Components, runs Server Actions, checks sessions, and calls
Supabase. Supabase Auth stores librarian authentication. Supabase PostgreSQL
stores `books`, `members`, `issues`, constraints, indexes, triggers, SQL
functions, and RLS policies.

The request-time reads are placed inside Suspense because Next.js Cache
Components is enabled. Presentational components receive data; database calls
are kept in `lib/data/`. Mutations are in `lib/actions/`. The Supabase client is
created in `lib/supabase/`. `proxy.ts` refreshes session cookies and performs an
optimistic route check. Server pages and actions verify `getCurrentUser()` again.
No service-role key is used.

![Figure 3.1: BookNest system architecture](../diagrams/fig-3-1-architecture.png)

**Figure 3.1: BookNest system architecture.** Source:
`report/diagrams/fig-3-1-architecture.mmd`.

## 3.2 Relationships in plain words

- A **book** is a title record. It can have many loan records over time.
- A **member** can borrow many books over time.
- An **issue**, called a loan record, connects exactly one book to exactly one
  member.
- A loan has `book_id`, which points to `books.id`.
- A loan has `member_id`, which points to `members.id`.
- Several loans can refer to the same book or member.
- A book and a member can have a many-to-many relationship over time through
  many `issues` rows. There is no direct book-member table.
- `return_date` empty means active. `return_date` non-empty means returned.
- `books.total_copies` is total owned copy count. `books.available_copies` is
  currently unborrowed copy count. `available_copies` must stay between zero and
  `total_copies`.
- Book authors are not a separate table. `books.author` contains one name or a
  comma-separated list.
- `members.member_code` is the human-readable unique member code. `members.id`
  is the internal UUID. `members.name` is not an ID.
- Foreign keys use `ON DELETE RESTRICT`; a book or member with active or
  returned loan history cannot be deleted.

![Figure 3.2: BookNest entity relationship diagram](../diagrams/fig-3-2-er-diagram.png)

**Figure 3.2: BookNest entity relationship diagram.** Source:
`report/diagrams/fig-3-2-er-diagram.mmd`.

## 3.3 Data dictionary

### Table 3.1: `books`

| Column | Type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | `uuid` | Primary key; `gen_random_uuid()`; not null. | Internal book identifier. |
| `title` | `text` | Not null; not blank; app maximum 200 characters. | Book title. |
| `author` | `text` | Not null; not blank; app accepts up to 10 comma-separated authors, 100 characters each. | Author display string; no separate author table. |
| `isbn` | `text` | Not null; not blank; unique; app checks ISBN-10 or ISBN-13 format. | Book ISBN. Hyphens and spaces are removed by app; letters are uppercased. |
| `category` | `text` | Not null; not blank; app maximum 80 characters. | Subject or shelf category. |
| `total_copies` | `integer` | Not null; `>= 0`; app add/edit requires 1 to 10,000. Schema default is 1; app supplies value. | Total physical copies owned. |
| `available_copies` | `integer` | Not null; `0 <= available_copies <= total_copies`. | Copies currently available. App sets initial value; issue/return and copy-total trigger maintain it. |
| `created_at` | `timestamptz` | Not null; default `now()`. | Record creation time. |

Table 3.1: `books` table.

### Table 3.2: `members`

| Column | Type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | `uuid` | Primary key; `gen_random_uuid()`; not null. | Internal member identifier. |
| `member_code` | `text` | Not null; not blank; unique; app accepts 2 to 20 uppercase letters, numbers, hyphens. | Human-readable library member code. |
| `name` | `text` | Not null; not blank; app maximum 200 characters. | Member name. |
| `email` | `text` | Not null; PostgreSQL checks `@` in non-empty address; app checks valid email and maximum 200. | Contact email. Not unique. |
| `phone` | `text` | Not null; not blank; app checks safe phone format and length. | Contact phone. |
| `created_at` | `timestamptz` | Not null; default `now()`. | Record creation time. |

Table 3.2: `members` table.

### Table 3.3: `issues`

| Column | Type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | `uuid` | Primary key; `gen_random_uuid()`; not null. | Internal loan identifier. |
| `book_id` | `uuid` | Not null; foreign key to `books.id`; `ON DELETE RESTRICT`. | Book borrowed. |
| `member_id` | `uuid` | Not null; foreign key to `members.id`; `ON DELETE RESTRICT`. | Member borrowing. |
| `issue_date` | `date` | Not null; default `current_date`. | Loan start date. |
| `due_date` | `date` | Not null; default `current_date + 14`; check `due_date = issue_date + 14`. | Return due date. |
| `return_date` | `date` | Null allowed; check `return_date is null or return_date >= issue_date`. | Null means active. Returned loans have return date. |
| `fine_amount` | `numeric(10,2)` | Not null; default 0; check `fine_amount >= 0`. | Late fine. `return_book` calculates it. Active loans show `current_fine`, which is separate from stored `fine_amount`. |

Table 3.3: `issues` table.

**Indexes.** `issues_book_id_idx`, `issues_member_id_idx`,
`issues_return_date_idx`, and partial `issues_due_date_active_idx` on `due_date`
where `return_date is null`. Unique constraints on `books.isbn` and
`members.member_code` create unique indexes.

**Migration 002.** `books_sync_available_copies` runs before `total_copies`
updates. It computes active copies as `old.total_copies - old.available_copies`.
It rejects a new total below active copies. It sets `available_copies` to new
total minus active copies when total changes. It does not interfere with
issue/return changes to `available_copies`. The migration is safe to re-run.

## 3.4 Business rules

| Rule | Explanation |
| --- | --- |
| 14-day loan | `due_date = issue_date + 14`. Due date is set by `issue_book`. |
| Late fine | `fine = greatest(0, current_date - due_date) * 5`. The unit is Tk per full late day. Display uses `৳`. |
| On-time return | `return_date <= due_date` gives `fine_amount = 0`. |
| Late return | `n` full days after due date gives `fine_amount = n * 5`. |
| Active loan limit | A member with 3 rows where `return_date is null` cannot receive another loan. |
| Availability | `available_copies` must be greater than 0 before issue. Issue subtracts one. Return adds one. |
| Copy totals | `0 <= available_copies <= total_copies`. Total changes cannot break this. Total cannot be lowered below active loans. |
| Double return | `return_book` rejects a loan whose `return_date` is already set. |
| Required data | Book title, authors, ISBN, category; member code, name, email, phone. App adds stricter validation. |
| Uniqueness | Book ISBN and member code are unique. |
| Book history | No delete from `books` if any `issues` row references it. |
| Member history | No delete from `members` if any `issues` row references it. |
| Atomic issue | Locking, checks, insert, copy decrement are one transaction. |
| Atomic return | Locking, checks, return update, fine, copy increment are one transaction. |
| Concurrency | `FOR UPDATE` locks prevent two requests from taking the last copy or exceeding the loan limit. |
| Authentication | `issue_book`, `return_book`, app mutations, reads require a current user. |
| Currency | Fine values are `numeric(10,2)`, displayed in Tk (`৳`) with two decimal places. |
| Dates | SQL dates are stored without time-of-day. Display format is `DD MMM YYYY`. App uses UTC calendar dates; repository assumes UTC. |
| Multiple authors | Stored as a comma-separated display string. Not separately tracked. |

Table 3.4: Business rules.

## 3.5 Issue Book flowchart

![Figure 3.3: Issue Book flowchart](../diagrams/fig-3-5-issue-book-flow.png)

**Figure 3.3: Issue Book flowchart.** Source:
`report/diagrams/fig-3-5-issue-book-flow.mmd`.

**Steps.** The librarian chooses a book and member. The server checks login and
UUIDs. PostgreSQL checks that book and member exist. It locks both rows. It
counts active loans. It rejects 3 or more active loans. It rejects no available
copy. It inserts an `issues` row with `issue_date = current_date`, `due_date =
current_date + 14`, `return_date = null`, `fine_amount = 0`. It decreases
`available_copies`. It revalidates related pages. Any failure stops the
transaction; no partial loan or copy change remains.

## 3.6 Return Book flowchart

![Figure 3.4: Return Book flowchart](../diagrams/fig-3-6-return-book-flow.png)

**Figure 3.4: Return Book flowchart.** Source:
`report/diagrams/fig-3-6-return-book-flow.mmd`.

**Steps.** The librarian chooses an active loan. The server checks login and
UUID. PostgreSQL locks the loan. It rejects missing or already returned loans.
It reads `due_date`. It sets `return_date = current_date`. It calculates `D =
max(0, current_date - due_date)`. It calculates `fine_amount = D * 5`. It
increases `available_copies`. It revalidates related pages. The app shows the
fine if `fine_amount > 0`; otherwise it says no fine. A failed request leaves
no partial changes.

## 3.7 Issue and return sequence

![Figure 3.5: Issue and return sequence diagram](../diagrams/fig-3-7-issue-return-sequence.png)

**Figure 3.5: Issue and return sequence diagram.** Source:
`report/diagrams/fig-3-7-issue-return-sequence.mmd`.

## 3.8 Data flow diagram level 0

![Figure 3.6: DFD level 0](../diagrams/fig-3-3-dfd-level-0.png)

**Figure 3.6: DFD level 0.** Source:
`report/diagrams/fig-3-3-dfd-level-0.mmd`.

At level 0, the **Librarian** sends login, book, member, issue, return, search,
and view requests to **BookNest**. BookNest reads and updates stored data. It
returns dashboard, catalogue, member, loan, overdue, success, error, and fine
information. The external entity does not access PostgreSQL directly in normal
app use.

## 3.9 Data flow diagram level 1

![Figure 3.7: DFD level 1](../diagrams/fig-3-4-dfd-level-1.png)

**Figure 3.7: DFD level 1.** Source:
`report/diagrams/fig-3-4-dfd-level-1.mmd`.

Level 1 breaks BookNest into:

1. **Sign in and sign out.** Receives credentials or logout request. Uses
   Supabase Auth session. Returns dashboard or login result.
2. **Manage books.** Receives book data, edit data, delete request, search term.
   Reads/writes `books`. Rejects duplicate ISBN, invalid values, copy conflicts,
   or history delete. Returns book list and messages.
3. **Manage members.** Receives member data, edit data, delete request, search
   term. Reads/writes `members`. Rejects duplicate member code, invalid values,
   or history delete. Returns directory and messages.
4. **Issue book.** Receives `book_id` and `member_id`. Reads `books`, `members`,
   `issues`. Checks rules. Writes `issues`. Updates `books.available_copies`.
   Returns new loan, due date, or error.
5. **Return book.** Receives `issue_id`. Reads `issues`. Checks active status.
   Updates `issues.return_date`, `issues.fine_amount`. Updates
   `books.available_copies`. Returns fine or error.
6. **Dashboard, active, overdue, health.** Reads `books`, `members`, `issues`.
   Returns counts, recent loans, overdue items, category totals, warnings.

Data stores are `books`, `members`, `issues`, and Supabase Auth. There is no
`fines`, `loans`, `authors`, `returns`, `reports`, or `reservations` table.

## 3.10 Module diagram

![Figure 3.8: BookNest module diagram](../diagrams/fig-3-8-module-diagram.png)

**Figure 3.8: BookNest module diagram.** Source:
`report/diagrams/fig-3-8-module-diagram.mmd`.

## 3.11 Security design

### Login and session

`/login` asks for librarian email and password. The `login` Server Action trims
and lowercases email, checks required fields and app password length, and calls
`supabase.auth.signInWithPassword`. Supabase verifies credentials. `@supabase/ssr`
writes session cookies. Passwords are not stored in BookNest tables. Public
sign-up should be disabled. The librarian account should already exist and be
confirmed. `logout` calls `supabase.auth.signOut`. Supabase Auth itself holds
the actual authentication records; they are not shown as project tables.

### Route protection

`proxy.ts` refreshes session cookies. If no user is present, protected requests
redirect to `/login`. A signed-in user opening `/login` redirects to
`/dashboard`. Signed-in users are required again in `getCurrentUser`, protected
layout, data reads, and server actions. Flash query parameters only control
messages; they do not grant authorization. `proxy.ts` matching excludes static
assets, not all security checks.

### Database protection

RLS is enabled on `books`, `members`, `issues`. Policy names are `Authenticated
users manage books`, `Authenticated users manage members`, and `Authenticated
users manage issues`. Each policy allows `FOR ALL` for `authenticated`; no
`anon` policy exists. `issue_book` and `return_book` are `security invoker`, not
`security definer`. Execution is revoked from `public`, granted to
`authenticated`, and each function checks `auth.uid()`. Table grants are given
to `authenticated`; no service-role key is used. Because policy checks are
`true`, any signed-in librarian can access all library data; there is no
per-member or per-role separation.

### Data integrity and safe operation

Server actions validate input before sending it. PostgreSQL checks non-blank
values, uniqueness, copy counts, due dates, return ordering, non-negative fine,
and references. Business-critical changes use SQL functions, not multi-step UI
writes. Secrets stay in `.env.local` or Vercel environment variables. Only
public Supabase URL and anon/publishable key reach the browser. `.env`,
`.env.local`, service-role keys, database passwords, member private data in test
records, and generated logs containing secrets must not be committed.

## 3.12 UI design

### Layout

Signed-out `/login` shows a calm library message and form. Authenticated pages
use `AppShell`: responsive sidebar, sticky header, main content, skip link, and
mobile menu. Navigation contains Dashboard, Books, Members, Issue/Return, and
Overdue. Overdue has a count badge. Header quick actions are Issue Book, Return
Book, Add Book, Add Member. Page titles match current route. Signed-in email is
shown. The logo name is BookNest. Layout uses CSS grid, flexible panels, cards,
responsive tables rendered as lists where appropriate, wrapping, and full-width
mobile forms.

### Visual style

The app uses Tailwind CSS 4 tokens. Body uses Inter. Headings use Sora. Colour
tokens include canvas `#f4f4f6`, surface `#fafafa`, ink `#0a0a0a`, muted
`#6b6b73`, accent `#5850af`, accent-strong `#45408f`, accent-soft `#ecebfa`,
warning `#92400e`, success `#0f766e`, danger `#b42318`, and related soft
backgrounds. Cards use rounded corners and restrained shadows. Icons come from
`lucide-react`. Accent is used sparingly. Printed diagrams in this report use
plain black or dark gray lines on white.

### Forms and feedback

Forms have visible labels, placeholders, hints, field errors, required markers
where appropriate, disabled pending states, and clear server errors. Book form
fields are title, authors, ISBN, category, total copies. Member fields are name,
member code, phone, email. Issue form has Book and Member selects. Return rows
have return action. Success notices appear after create/update/delete/issue/
return. Empty, skeleton, and error states are present. Focus is visible. Reduced
motion preferences are respected. Icons are decorative when text labels exist;
otherwise they have accessible names. Mobile navigation has an accessible close
button. Currency uses `৳`. Dates use `DD MMM YYYY`.
