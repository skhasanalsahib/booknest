# BookNest — Simple Database CRUD Guide

BookNest uses **Supabase PostgreSQL**. You can run SQL in **Supabase → SQL Editor
→ New query**, or use **Supabase → Table Editor** for simple row editing. You do
**not** need XAMPP, MySQL, SQLite, PHP, or a local database server.

CRUD means:

| Operation | SQL | BookNest app equivalent |
| --- | --- | --- |
| **Create** | `INSERT` | Add Book / Add Member; Issue Book for loans. |
| **Read** | `SELECT` | Dashboard; Books; Members; Issue/Return; Overdue; search. |
| **Update** | `UPDATE` | Edit Book / Edit Member; Return Book for loan changes. |
| **Delete** | `DELETE` | Delete Book / Delete Member when no loan history exists. |

Always read `docs/database.md` for constraints. On your **live** library, make a
backup first, test changes in a disposable Supabase project when possible, and do
not run `supabase/seed.sql`; it **truncates and replaces** all books, members, and
issues.

---

## 1. Open a query

1. Go to https://supabase.com and open your BookNest project.
2. Choose **SQL Editor**.
3. Choose **New query**.
4. Paste one example at a time.
5. Press **Run** (or Ctrl/Cmd + Enter).
6. Read errors carefully; PostgreSQL rejects invalid data instead of silently
   corrupting it.

The schema should already contain:

```sql
public.books
public.members
public.issues
```

If those tables are missing, apply `supabase/migrations/001_schema.sql`, then
`supabase/migrations/002_book_copies.sql`. Do not re-run `001_schema.sql` over an
existing BookNest database. `002_book_copies.sql` is safe to re-run.

---

## 2. The only three BookNest tables

### `books`

```txt
id                uuid        internal ID, generated automatically
title             text        book title, required
author            text        one author or comma-separated authors, required
isbn              text        unique ISBN, required
category          text        category, required
total_copies      integer     total physical copies, >= 0
available_copies  integer     currently unborrowed copies, 0..total_copies
created_at        timestamptz generated automatically
```

### `members`

```txt
id           uuid        internal ID, generated automatically
member_code  text        unique library code, required, e.g. BN-2026-001
name         text        member name, required
email        text        contact email, required; not unique
phone        text        contact phone, required
created_at   timestamptz generated automatically
```

### `issues` — loan records

```txt
id           uuid        internal ID, generated automatically
book_id      uuid        which book was borrowed
member_id    uuid        which member borrowed it
issue_date   date        loan start
due_date     date        issue_date + 14 days
return_date  date        null = active; non-null = returned
fine_amount  numeric     late fine amount, 0 or more
```

**Do not treat `issues` as a normal independent CRUD table.** Creating and
returning loans changes `books.available_copies`, due-date checks, and fine rules.
Use BookNest’s **Issue Book** / **Return Book** screens, or the Postgres
`issue_book()` / `return_book()` functions in an authenticated app session. A raw
`INSERT`, `UPDATE`, or `DELETE` on `issues` can make copy counts and fines wrong.

---

## 3. CRUD on Books

### Create a book

Replace the example values. The ISBN must be unique. `total_copies` must be a
whole number; BookNest’s add-book form currently requires at least one copy.
`available_copies` starts equal to `total_copies`. Let PostgreSQL generate `id`
and `created_at`.

```sql
insert into public.books
  (title, author, isbn, category, total_copies, available_copies)
values
  ('Clean Code', 'Robert C. Martin', '9780132350884', 'Technology', 1, 1)
returning *;
```

If your project already has seeded `Clean Code`, use a real **different** unique
ISBN or a disposable test book instead.

For multiple authors, keep one `author` field and comma-separate names:

```sql
insert into public.books
  (title, author, isbn, category, total_copies, available_copies)
values
  (
    'The Pragmatic Programmer',
    'Andrew Hunt, David Thomas',
    '9780201616224',
    'Technology',
    3,
    3
  )
returning *;
```

Again, those sample ISBNs may already exist in seeded data; check first:

```sql
select * from public.books where isbn = '9780132350884';
```

### Read books

```sql
select * from public.books;
```

```sql
select id, title, author, isbn, category, total_copies, available_copies
from public.books
order by title;
```

Search examples:

```sql
select * from public.books
where title ilike '%alchemist%';
```

```sql
select * from public.books
where author ilike '%Hunt%'
   or isbn = '9780201616224'
   or category ilike '%Technology%';
```

```sql
select * from public.books
where available_copies > 0;
```

### Update a book

Always include `where`. `returning *` prints the row after changing it. Find the
row first. Use `id`, `isbn`, or another unique value; titles are not necessarily
unique.

```sql
select * from public.books where isbn = '9780132350884';
```

```sql
update public.books
set title = 'Clean Code',
    category = 'Technology'
where isbn = '9780132350884'
returning *;
```

Update `total_copies`, not `available_copies`. BookNest’s trigger in migration
`002` keeps `available_copies` consistent when `total_copies` changes.

```sql
update public.books
set total_copies = 3
where isbn = '9780132350884'
returning id, title, total_copies, available_copies;
```

This fails if you try to lower `total_copies` below books already on loan. It
also needs migration `002` to keep available counts synchronized.

Do **not** casually change `available_copies`, `id`, or `created_at`. App loans
maintain `available_copies`. Bad manual edits can disagree with `issues`.

### Delete a book

Delete only a book with no loan history. BookNest blocks deletion if any active
or returned loan references it.

```sql
select *
from public.issues
where book_id = (
  select id from public.books where isbn = '9789999999991'
);
```

If that query returns no rows:

```sql
delete from public.books
where isbn = '9789999999991'
returning *;
```

There is no `cascade` in BookNest. Deleting a book with loan history fails
instead of deleting loan records. Do not `truncate`, `drop table`, or remove
constraints just to force it.

---

## 4. CRUD on Members

### Create a member

Required fields are `member_code`, `name`, `email`, and `phone`. `id` and
`created_at` are generated. `member_code` is unique. BookNest’s app normally
uppercases the member code; raw SQL does not automatically do that.

```sql
insert into public.members
  (member_code, name, email, phone)
values
  ('BN-2026-999', 'Test Member', 'test.member@example.com', '01700000000')
returning *;
```

Use `BN-2026-999`, `test.member@example.com`, or other sample data only if it
does not already exist and only on test data. Do not put real member information
into a report or commit it.

### Read members

```sql
select * from public.members;
```

```sql
select id, member_code, name, email, phone
from public.members
order by name;
```

```sql
select * from public.members
where name ilike '%Rahman%'
   or member_code ilike '%BN-2024%'
   or email ilike '%@example.com'
   or phone like '%017%';
```

**ID vs member code:** `id` is an internal UUID used by `issues.member_id`.
`member_code` is the unique library code shown to the librarian. `name` is not an
ID. Email is contact information and is not unique.

### Update a member

```sql
select * from public.members where member_code = 'BN-2026-999';
```

```sql
update public.members
set name = 'Test Member',
    phone = '01711111111'
where member_code = 'BN-2026-999'
returning *;
```

```sql
update public.members
set email = 'test.member@example.com'
where id = 'paste-member-uuid-here'
returning *;
```

Replace `'paste-member-uuid-here'` with an actual UUID returned by `SELECT`; it
is not literal text you should keep in a real query. The second example needs a
valid UUID format.

### Delete a member

Only delete a member with no loan history. Both active and returned loans block
deletion.

```sql
select *
from public.issues
where member_id = (
  select id from public.members where member_code = 'BN-2026-999'
);
```

If no rows are returned:

```sql
delete from public.members
where member_code = 'BN-2026-999'
returning *;
```

---

## 5. Read loans safely

```sql
select * from public.issues;
```

```sql
select * from public.issues where return_date is null;   -- active
select * from public.issues where return_date is not null; -- returned
```

Active overdue loans:

```sql
select i.*, b.title, m.name, m.member_code
from public.issues i
join public.books b on b.id = i.book_id
join public.members m on m.id = i.member_id
where i.return_date is null
  and i.due_date < current_date
order by i.due_date asc;
```

Current overdue fine formula for active loans:

```sql
select
  i.id,
  b.title,
  m.name,
  i.due_date,
  current_date - i.due_date as days_late,
  greatest(0, current_date - i.due_date) * 5 as current_fine
from public.issues i
join public.books b on b.id = i.book_id
join public.members m on m.id = i.member_id
where i.return_date is null
  and i.due_date < current_date
order by i.due_date asc;
```

Returned loans already store final `fine_amount`.

---

## 6. Safe issue and return operations

Use the app rather than raw SQL. For a viva, these are the correct concepts.

### Issue a book

```sql
-- Find IDs first
select id, title, available_copies
from public.books
where available_copies > 0;

select id, member_code, name
from public.members;

-- In an authenticated app session, call:
-- select * from public.issue_book(
--   '<book-uuid>'::uuid,
--   '<member-uuid>'::uuid
-- );
```

`issue_book()` atomically checks authentication, book/member existence, available
copies, maximum 3 active loans, creates the loan, sets `due_date = issue_date +
14`, and decreases `available_copies`. Replace `<book-uuid>` and `<member-uuid>`
with actual UUIDs. `issue_book` requires a signed-in Supabase Auth user; simply
opening the Supabase SQL Editor does not create `auth.uid()`.

### Return a book

```sql
select id, book_id, member_id, due_date, return_date
from public.issues
where return_date is null;
```

```sql
-- In an authenticated app session, call:
-- select * from public.return_book('<issue-uuid>'::uuid);
```

`return_book()` checks authentication and prevents double return, sets
`return_date`, calculates `max(0, today - due_date) × 5`, restores one copy, and
stores `fine_amount`. Replace `<issue-uuid>`. As with `issue_book`, use an app
session where `auth.uid()` exists rather than assuming Supabase SQL Editor has a
librarian session.

### What not to do

Do not issue a loan with raw `INSERT INTO issues ...`; you could skip copy-count
changes and constraints. Do not return a loan with raw `UPDATE issues SET
return_date=...`; `available_copies` and `fine_amount` would not be updated
correctly. Do not `DELETE FROM issues` on live data; history would disappear and
copy counts would no longer match.

---

## 7. Safe update workflow with a transaction

Use transactions when testing. `begin` starts; `rollback` undoes everything;
`commit` keeps changes. `returning *` shows what changed.

### Keep changes

```sql
begin;

select * from public.members
where member_code = 'BN-2026-999';

update public.members
set phone = '01711111111'
where member_code = 'BN-2026-999'
returning *;

-- Check the output, then:
commit;
```

### Cancel changes

```sql
begin;

update public.books
set title = 'Temporary title'
where isbn = '9780132350884'
returning *;

rollback; -- restores original title
```

### Critical rule: `WHERE`

These are dangerous because they affect **every row**:

```sql
-- DO NOT RUN
update public.books set title = 'Oops';
delete from public.books;
delete from public.members;
truncate public.books, public.members, public.issues;
drop table public.books;
```

Correct pattern:

```sql
update public.books
set title = 'New title'
where id = 'paste-member-or-book-uuid-here';

delete from public.members
where member_code = 'BN-2026-999';
```

For the `UPDATE`, replace `'paste-member-or-book-uuid-here'` with an actual
book UUID. (Books are identified by `books.id`, not `members.id`.)

---

## 8. CRUD in BookNest itself

You usually do not need SQL for normal teacher/viva demos.

| Want to... | Use |
| --- | --- |
| Add a book | Books → Add a book. Enter title, comma-separated authors, unique ISBN, category, total copies. |
| Read/search books | Books; search title, author, ISBN, category. |
| Update book | Books → Edit. Change title/authors/ISBN/category; adjust `total_copies`, not `available_copies`. |
| Delete book | Books → Delete; only if no loan history. |
| Add member | Members → Add member; unique member code; name/email/phone. |
| Read/search members | Members; name/code/email/phone. |
| Update member | Members → Edit. |
| Delete member | Members → Delete; only if no loan history. |
| Create loan | Issue/Return → Issue; choose available book + eligible member. |
| Update loan to returned | Issue/Return or Overdue → Return; app computes return date + fine. |
| Read active/returned loans | Issue/Return; Overdue; Dashboard. |
| Delete loan | Not supported in BookNest; do not delete history in production. |

### Simple viva answers

- **PostgreSQL** is the relational database. Supabase hosts/manages PostgreSQL;
  it is not SQLite.
- **SQL** is the language used to query and change PostgreSQL.
- `SELECT` reads; `INSERT` creates; `UPDATE` changes; `DELETE` removes.
- `WHERE` chooses which rows are changed. Without it, an `UPDATE` or `DELETE`
  can affect every row.
- `id` is an automatically generated UUID. `isbn` for books and `member_code`
  for members are human-readable unique identifiers.
- Foreign keys connect `issues.book_id` to `books.id` and `issues.member_id` to
  `members.id`.
- Constraints reject invalid data; unique constraints reject duplicates.
- BookNest checks loan limits/copy availability and uses `issue_book()` /
  `return_book()` so related changes happen in one transaction.
- `available_copies` means currently unborrowed copies; `total_copies` means all
  copies owned.
- `return_date = null` means active; non-null means returned.
- `due_date` is automatically `issue_date + 14`.
- Late fine is `5 Tk × days late`, `0` on time.
- RLS allows signed-in librarians, blocks anonymous access; service-role keys
  are not used.
- Migrations `001` and `002` create schema; `002` maintains `available_copies`
  when `total_copies` changes. On an existing database, do not re-run `001`;
  run `002` only if it was not already applied.
- `supabase/seed.sql` is **destructive sample data**; it truncates tables. Do not
  run it on real/live data.

---

## 9. What to do if a query fails

| Error or symptom | What it usually means |
| --- | --- |
| `relation "books" does not exist` | Schema not created; check Supabase project and `001`, or schema name `public`. |
| `relation "public.books" does not exist` | Wrong Supabase project/schema or `001` not applied. |
| `duplicate key value violates unique constraint` | ISBN/member code/id already exists. Read existing rows first. |
| `permission denied` / RLS error | Not signed in / wrong Supabase project / policy not applied; SQL Editor vs app roles differ. |
| `violates check constraint` | Invalid value, e.g. negative copy count, bad due date, `available_copies > total_copies`. |
| `violates foreign key constraint` | Referenced book/member/loan does not exist, or deletion is blocked by loan history. |
| `This member already has 3 active loans` | Return a loan first. |
| `No copies available` | Choose another book or return a copy. |
| `Total copies cannot be lower...` | Active loans require those copies; return books first or keep total high enough. |
| `UPDATE` changed too many rows | Stop; transaction `rollback` if possible; re-query; add a precise `WHERE`. |
| `DELETE` failed | Loan history or another constraint; inspect `issues`; do not remove constraints. |
| App still shows old data | Refresh/revalidate; confirm Vercel points at same Supabase project; check query. |

Never paste `SUPABASE_SERVICE_ROLE_KEY`, database passwords, real member emails,
or phone numbers into reports, Git commits, screenshots, or chat.
