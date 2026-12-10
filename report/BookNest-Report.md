# BookNest (Library Management System) Web Based Application

| Field | Detail |
| --- | --- |
| Course name | ________ |
| Course code | ________ |
| Project name | BookNest (Library Management System) Web Based Application |
| Report number | ________ |

**Submitted to**

| Teacher name | ________ |
| --- | --- |
| Designation | ________ |
| Department | ________ |

**Date of submission:** ________

**Submitted by**

| Student name | Student ID | Semester | Section |
| --- | --- | --- | --- |
| ________ | ________ | ________ | ________ |

| Student signature | Lecturer signature |
| --- | --- |
| ________ | ________ |

<div class="page-break"></div>

## Table of contents

1. Introduction ........ 3

2. Objectives ........ 3

3. System scope ........ 3

4. Business rules ........ 4

5. Entity identification ........ 5

6. Entity and relationship overview ........ 5

7. Data flow diagram ........ 5

8. ER diagram ........ 6

9. Database schema ........ 8

10. SQL CREATE TABLE statements ........ 8

11. Application/System ........ 13

12. Query explanations ........ 17

13. Normalization ........ 18

14. Integrity constraints ........ 19

15. Conclusion ........ 20

<div class="page-break"></div>

# 1. Introduction

BookNest is a web-based library management system for one librarian. It keeps a book catalogue, member directory, loan records, return dates, overdue items, and late fines in one place. Librarians can add, edit, search, issue, return, and review records. The application uses Next.js, Supabase PostgreSQL, Supabase Auth, and Vercel, and it checks login, validation, constraints, and permissions before changing data.

# 2. Objectives

- Manage books, including authors, ISBN, category, total copies, available copies, and multiple authors.
- Manage library members with unique member codes and contact details.
- Issue an available book to an eligible member for 14 days.
- Return an active loan, restore one copy, and calculate a late fine.
- Keep copy counts correct when loans are issued, returned, or total copies are changed.
- Provide an overdue list, dashboard counts, search, responsive navigation, and protected librarian access.

# 3. System scope

BookNest is for a small university library with one librarian. It covers catalogue management, member records, issue and return, overdue tracking, fine calculation, and basic reporting on screen. It does not provide member login, reservations, renewals, payment collection, barcode scanning, multiple branches, multiple roles, email reminders, report exports, or physical copy tracking. Books that have loan history cannot be removed because loan records must remain reliable. Members with loan history cannot be removed.

<div class="page-break"></div>

# 4. Business rules

| Rule | Requirement | Where it is enforced |
| --- | --- | --- |
| 14-day loan | `due_date = issue_date + 14`. | `issue_book`; `issues_due_date_is_fourteen_days`. |
| 5 Tk fine per late day | Fine is `max(0, current_date - due_date) * 5`. | `return_book`. |
| 3 active loans per member | A member cannot have more than 3 loans with `return_date` null. | `issue_book`. |
| No issue when available copies is 0 | `available_copies` must be greater than 0. | `issue_book`; `books_available_copies_valid`. |
| Cannot delete a book or member with an active loan | A referenced loan blocks deletion. | `issues.book_id` and `issues.member_id`; `ON DELETE RESTRICT`. |
| ISBN unique | No two books share one `isbn`. | `books.isbn` `UNIQUE`; `books_isbn_not_blank`. |
| Member code unique | No two members share one `member_code`. | `members.member_code` `UNIQUE`; `members_code_not_blank`. |

The deletion keys block any loan history, not only active loans. `books_available_copies_valid` requires `available_copies >= 0` and `available_copies <= total_copies`. Issuing subtracts one copy; returning adds one. On-time returns have `fine_amount = 0`. Fine payment is not recorded.

<div class="page-break"></div>

# 5. Entity identification

| SL | Entity | Purpose |
| --- | --- | --- |
| 1 | `books` | Stores book titles, comma-separated authors, unique ISBN, category, total copies, available copies, and creation time. |
| 2 | `members` | Stores unique member code, name, email, phone, and creation time. |
| 3 | `issues` | Stores one loan per borrowed copy, linking a book and member, with issue, due, return, and fine fields. |

# 6. Entity and relationship overview

A book can appear in many issue records, and a member can have many issue records. Each issue record belongs to exactly one book and one member. Over time, one book and one member can share several issue records; the `issues` table connects them in a many-to-many relationship. Book facts stay in `books`, member facts stay in `members`, and loan facts stay in `issues`. Internal `id` values are UUIDs. `books.isbn` and `members.member_code` are separate human-readable unique values. The available-copy counter is maintained; it is not a list of physical copies.

| Relationship | Cardinality | Foreign key |
| --- | --- | --- |
| `books` to `issues` | One book has many issues; one issue has one book. | `issues.book_id` references `books.id`. |
| `members` to `issues` | One member has many issues; one issue has one member. | `issues.member_id` references `members.id`. |

# 7. Data flow diagram

The librarian sends login, book, member, issue, return, search, and view requests to BookNest. BookNest checks the session, validates input, reads or updates `books`, `members`, and `issues`, and uses Supabase Auth for login. Results returned include dashboard counts, catalogue, member details, active loans, overdue items, success messages, errors, due dates, and fines. Supabase PostgreSQL stores data. Normal app use does not let the librarian query the database directly.

![Figure 7.1 Data flow diagram level 0.](diagrams/fig-3-3-dfd-level-0.png)

**Figure 7.1 Data flow diagram level 0.**
It shows BookNest receiving librarian requests and exchanging data with the database; authentication and library data move through BookNest, not a separate public path.

# 8. ER diagram

The ER diagram shows `books` and `members` connected to `issues`. `issues.book_id` references `books.id`, and `issues.member_id` references `members.id`. Both relationships are one-to-many from book or member to issue records. `books.id`, `members.id`, and `issues.id` are primary keys. `books.isbn` and `members.member_code` are unique. Foreign keys use `ON DELETE RESTRICT`. Other fields describe book details, member contact details, loan dates, return status, and fine amount.

![Figure 8.1 Entity relationship diagram.](diagrams/fig-3-2-er-diagram.png)

**Figure 8.1 Entity relationship diagram.**
`books` and `members` each connect to many `issues`; every issue has one book and one member; UUID keys identify rows and foreign keys preserve links.

# 9. Database schema

The `books` table stores one row per title in the catalogue. `title`, `author`, `isbn`, and `category` are required. `author` holds a comma-separated display string for one or more authors; there is no separate author table. `total_copies` counts all copies. `available_copies` counts copies not currently issued. Both counts are integers, and database checks keep them between zero and total, with available not above total. `isbn` is unique. `id` and `created_at` are generated.

The `members` table stores one row per library member. `member_code` is a unique short identifier. `name`, `email`, `phone`, and `member_code` are required. `email` has a basic database `@` check; the app applies stricter validation. `id` and `created_at` are generated. Member login is not a field in this table; Supabase Auth stores the librarian login separately.

The `issues` table stores one loan record. `book_id` and `member_id` are required foreign keys. `issue_date` defaults to today. `due_date` is issue date plus 14 days. `return_date` is null for active loans and holds the return day after return. `fine_amount` starts at 0 and stores the final calculated fine for returned loans. Active loans show a current fine calculated from today and `due_date`. `fine_amount` cannot be negative. `id` is generated.

# 10. SQL CREATE TABLE statements

SQL (Structured Query Language) sends instructions to a database. BookNest uses PostgreSQL on Supabase, not MySQL. PostgreSQL uses `uuid`, `text`, `integer`, `numeric`, `timestamptz`, `date`, `CHECK`, `UNIQUE`, and generated UUID defaults. MySQL often uses `BIGINT`, `VARCHAR`, `AUTO_INCREMENT`, `TIMESTAMP`, and different function names. BookNest migrations use only the PostgreSQL forms.

The following statements are copied from `supabase/migrations/001_schema.sql`. The `public` schema name is part of the real project.

<table class="sql-create"><thead><tr><th>Table name</th><th>SQL statement</th></tr></thead><tbody><tr><td><code>books</code></td><td><pre>create table public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text not null,
  isbn text not null unique,
  category text not null,
  total_copies integer not null default 1,
  available_copies integer not null,
  created_at timestamptz not null default now(),

  constraint books_title_not_blank check (length(btrim(title)) &gt; 0),
  constraint books_author_not_blank check (length(btrim(author)) &gt; 0),
  constraint books_isbn_not_blank check (length(btrim(isbn)) &gt; 0),
  constraint books_category_not_blank check (length(btrim(category)) &gt; 0),
  constraint books_total_copies_valid check (total_copies &gt;= 0),
  constraint books_available_copies_valid
    check (available_copies &gt;= 0 and available_copies &lt;= total_copies)
);</pre></td></tr><tr><td><code>members</code></td><td><pre>create table public.members (
  id uuid primary key default gen_random_uuid(),
  member_code text not null unique,
  name text not null,
  email text not null,
  phone text not null,
  created_at timestamptz not null default now(),

  constraint members_code_not_blank check (length(btrim(member_code)) &gt; 0),
  constraint members_name_not_blank check (length(btrim(name)) &gt; 0),
  constraint members_email_shape check (position(&#x27;@&#x27; in email) &gt; 1),
  constraint members_phone_not_blank check (length(btrim(phone)) &gt; 0)
);</pre></td></tr><tr><td><code>issues</code></td><td><pre>create table public.issues (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books (id) on delete restrict,
  member_id uuid not null references public.members (id) on delete restrict,
  issue_date date not null default current_date,
  due_date date not null default (current_date + 14),
  return_date date,
  fine_amount numeric(10, 2) not null default 0,

  constraint issues_due_date_is_fourteen_days
    check (due_date = issue_date + 14),
  constraint issues_return_after_issue
    check (return_date is null or return_date &gt;= issue_date),
  constraint issues_fine_not_negative check (fine_amount &gt;= 0)
);</pre></td></tr></tbody></table>

## issue_book function

1. `issue_book` first checks that a Supabase Auth user is signed in.
2. It checks that the requested book and member exist.
3. It rejects a member who already has 3 active loans.
4. It rejects a book whose `available_copies` is 0.
5. It inserts a loan for 14 days, sets `fine_amount` to 0, decreases `available_copies`, and returns the new issue; it runs in one transaction.

```sql
create or replace function public.issue_book(
  p_book_id uuid,
  p_member_id uuid
)
returns public.issues
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_book public.books%rowtype;
  v_issue public.issues%rowtype;
  v_active_loans integer;
begin
  if auth.uid() is null then
    raise exception 'You must be signed in to issue a book.'
      using errcode = '28000';
  end if;

  -- Lock the book so concurrent issues cannot both take the last copy.
  select *
    into v_book
    from public.books
   where id = p_book_id
     for update;

  if not found then
    raise exception 'Book not found.' using errcode = 'P0002';
  end if;

  -- Lock the member so concurrent issues cannot both pass the 3-loan check.
  perform 1
     from public.members
    where id = p_member_id
      for update;

  if not found then
    raise exception 'Member not found.' using errcode = 'P0002';
  end if;

  select count(*)
    into v_active_loans
    from public.issues
   where member_id = p_member_id
     and return_date is null;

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

  update public.books
     set available_copies = available_copies - 1
   where id = p_book_id;

  return v_issue;
end;
$$;
```

## return_book function

1. `return_book` first checks that a Supabase Auth user is signed in.
2. It checks that the loan exists and has not already been returned.
3. It calculates `fine_amount` as `greatest(0, current_date - due_date) * 5`.
4. It sets `return_date` to `current_date`.
5. It adds one back to `available_copies`, returns the updated issue, and runs in one transaction.

```sql
create or replace function public.return_book(p_issue_id uuid)
returns public.issues
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_issue public.issues%rowtype;
  v_fine numeric(10, 2);
begin
  if auth.uid() is null then
    raise exception 'You must be signed in to return a book.'
      using errcode = '28000';
  end if;

  select *
    into v_issue
    from public.issues
   where id = p_issue_id
     for update;

  if not found then
    raise exception 'Loan not found.' using errcode = 'P0002';
  end if;

  if v_issue.return_date is not null then
    raise exception 'This book has already been returned.'
      using errcode = 'P0001';
  end if;

  -- 5 Tk for every full day after the due date. Due today means zero.
  v_fine := greatest(0, current_date - v_issue.due_date) * 5;

  update public.issues
     set return_date = current_date,
         fine_amount = v_fine
   where id = p_issue_id
  returning * into v_issue;

  update public.books
     set available_copies = available_copies + 1
   where id = v_issue.book_id;

  return v_issue;
end;
$$;
```

# 11. Application/System

The main screens are login, dashboard, books, members, issue book, return book, and overdue. Login asks the librarian for email and password. Dashboard shows total copies, active loans, overdue loans, members, recent loans, attention items, and collection health. Books supports search, add, edit, copy totals, and delete when permitted. Members supports search, add, edit, member codes, contact details, and delete when permitted. Issue Book lists available titles and eligible members. Return Book lists active loans and shows current fine. Overdue lists active loans past due and offers return.

![Figure 11.1 Login page.](screenshots/login.png)

**Figure 11.1 Login page.** Shows the BookNest librarian email and password sign-in form.

![Figure 11.2 Dashboard.](screenshots/dashboard.png)

**Figure 11.2 Dashboard.** Shows counts, quick actions, overdue items, recent loans, and collection health.

![Figure 11.3 Books.](screenshots/books-list.png)

**Figure 11.3 Books.** Shows book search, titles, authors, ISBNs, categories, copy counts, and actions.

![Figure 11.4 Members.](screenshots/members.png)

**Figure 11.4 Members.** Shows member search, member codes, names, contact details, and member actions.

![Figure 11.5 Issue book.](screenshots/issue-book.png)

**Figure 11.5 Issue book.** Shows available-book and eligible-member choices plus issue rules.

<div class="placeholder"><strong>Screenshot placeholder</strong><br>return-book-with-fine.png</div>

**Figure 11.6 Return with fine.** Shows returning a late loan and the collected fine amount.

![Figure 11.7 Overdue list.](screenshots/overdue-list.png)

**Figure 11.7 Overdue list.** Shows overdue loans, days late, current fines, totals, and return actions.

# 12. Query explanations

## List books with search

```sql
SELECT id, title, author, isbn, category, total_copies, available_copies
FROM public.books
WHERE title ILIKE '%' || $1 || '%'
   OR author ILIKE '%' || $1 || '%'
   OR isbn ILIKE '%' || $1 || '%'
   OR category ILIKE '%' || $1 || '%'
ORDER BY title ASC;
```

`SELECT` chooses the book fields. `FROM` reads `books`. `WHERE` keeps titles, authors, ISBNs, or categories containing the search text. `ORDER BY` sorts titles. The BookNest app uses Supabase search filters for the same fields.

## Issued books with member names

```sql
SELECT i.id, b.title, b.author, m.name AS member_name,
       m.member_code, i.issue_date, i.due_date
FROM public.issues AS i
JOIN public.books AS b ON b.id = i.book_id
JOIN public.members AS m ON m.id = i.member_id
WHERE i.return_date IS NULL
ORDER BY i.due_date ASC;
```

`JOIN` connects each loan to one book and one member. `WHERE` keeps only active loans. Results show which member has which book. `ORDER BY` puts the nearest due date first.

## Overdue list with days late and fine

```sql
SELECT i.id, b.title, m.name, m.member_code,
       CURRENT_DATE - i.due_date AS days_late,
       GREATEST(0, CURRENT_DATE - i.due_date) * 5 AS current_fine
FROM public.issues AS i
JOIN public.books AS b ON b.id = i.book_id
JOIN public.members AS m ON m.id = i.member_id
WHERE i.return_date IS NULL AND i.due_date < CURRENT_DATE
ORDER BY i.due_date ASC;
```

Only active loans past `due_date` appear. `CURRENT_DATE - i.due_date` counts full calendar days late. `GREATEST` prevents a negative fine. Each late day adds 5 Tk. Results start with the oldest due date.

## Dashboard counts

```sql
SELECT
  (SELECT COALESCE(SUM(total_copies), 0) FROM public.books) AS total_books,
  (SELECT COUNT(*) FROM public.issues WHERE return_date IS NULL) AS books_issued,
  (SELECT COUNT(*)
   FROM public.issues
   WHERE return_date IS NULL AND due_date < CURRENT_DATE) AS overdue_books,
  (SELECT COUNT(*) FROM public.members) AS total_members;
```

This returns one summary row. `SUM(total_copies)` counts all book copies, not titles. `COUNT` counts loans or members. `COALESCE` returns 0 when no books exist. The BookNest app uses separate Supabase reads and combines results.

## SQL keywords used

SELECT, FROM, JOIN, WHERE, ORDER BY, COUNT, PRIMARY KEY, FOREIGN KEY, UNIQUE, CHECK.

# 13. Normalization

BookNest separates `books`, `members`, and `issues`. Book title, ISBN, category, and book copy counts stay in `books`. Member name, code, email, and phone stay in `members`. Loan dates and fine data stay in `issues`. An issue stores only foreign keys to the related book and member, not copies of member name or book title.

**1NF.** Each row holds one scalar value in each column, and repeated loans are separate `issues` rows rather than a list inside a member or book. One real limitation is `books.author`: multiple authors are stored as one comma-separated display string. A strictly normalized design would add an `authors` table and a book-author linking table; BookNest instead searches the stored comma-separated author text. **2NF.** Each table has a single-column primary key (`id`), so no non-key field depends on only part of a key. **3NF.** Stable book and member facts are not transitive copies inside `issues`. Two practical exceptions are `due_date`, which is stored as `issue_date + 14`, and `available_copies`, which is a maintained count; the schema uses stored derived values for checks and faster queries rather than claiming perfect 3NF. Returned `fine_amount` is a loan fact, while current fine for an active loan is calculated from `due_date`. BookNest uses a readable small-project schema rather than a fully normalized design.

# 14. Integrity constraints

- **Primary keys.** `books.id`, `members.id`, and `issues.id` are UUID primary keys generated by `gen_random_uuid()`. They uniquely identify each row.
- **Foreign keys.** `issues.book_id` references `books.id`; `issues.member_id` references `members.id`. Both are `NOT NULL`. Both use `ON DELETE RESTRICT`, so related loan history blocks deletion.
- **NOT NULL.** Book title, author, ISBN, category, copy counts, member code, member name, email, phone, loan links, dates, and fine amount cannot be null. `issues.return_date` can be null while a loan is active. `books.created_at`, `members.created_at`, `issues.issue_date`, `issues.due_date`, and `issues.fine_amount` have defaults where shown in the SQL.
- **UNIQUE.** `books.isbn` and `members.member_code` must not repeat. The non-blank checks prevent empty unique identifiers. `isbn` and `member_code` are not declared as primary keys; `id` is the primary key.
- **CHECK.** Book title, author, ISBN, and category must not be blank. `total_copies >= 0`. `available_copies >= 0`. `available_copies <= total_copies`. Member code and name must not be blank. Basic member email shape checks for `@`; app validation checks valid email syntax. Phone must not be blank. `due_date = issue_date + 14`. `return_date` is null or not earlier than `issue_date`. `fine_amount >= 0`.
- **Copy-count maintenance.** Migration `002_book_copies.sql` adds `books_sync_available_copies`. It rejects lowering `total_copies` below active loans and adjusts `available_copies` when total copies change. Issue and return functions maintain available counts atomically.
- **Database function checks.** `issue_book` checks authentication, existing records, maximum active loans, available copies, 14-day due date, copy decrement, and returned issue data. `return_book` checks authentication, existing loan, already-returned status, return date, calculated fine, copy restoration, and returned issue data. Server actions validate input again.
- **RLS.** Row Level Security is enabled on `books`, `members`, and `issues`. `authenticated` users can manage records; `anon` has no policy. `issue_book` and `return_book` are granted only to `authenticated`. No service-role key is used.

# 15. Conclusion

BookNest implements the planned library workflow. A librarian can manage books and members, search records, issue available copies, return active loans, view overdue items, calculate late fines, and inspect dashboard counts. PostgreSQL tables `books`, `members`, and `issues` store the data. Foreign keys preserve links. Uniqueness, non-null, check, copy-count, transaction, trigger, RLS, `issue_book`, `return_book`, 14-day, fine, and loan-limit rules protect data. The Next.js interface is responsive, and Supabase and Vercel provide hosting.

**Limits.** There is no member login, reservation, renewal, payment collection, barcode scanning, multi-branch operation, multi-role access, email reminder, report export, separate author table, or individual physical-copy row. Returned `fine_amount` records a calculated fine, not payment.

**Future ideas.**

1. Add automated database and browser tests, including late-return, max-loan, no-copy, RLS, and concurrent issue cases.
2. Add member accounts and member-specific loan history with separate permissions.
3. Add reminders for due and overdue books after checking privacy and notification rules.
4. Add reservations or renewals with clear copy-count, due-date, fine, and queue rules.
