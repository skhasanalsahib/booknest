-- BookNest schema
-- Run this file once in a fresh Supabase project's SQL editor.
-- It creates the tables, constraints, indexes, RLS policies, and RPC functions.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text not null,
  isbn text not null unique,
  category text not null,
  total_copies integer not null default 1,
  available_copies integer not null,
  created_at timestamptz not null default now(),

  constraint books_title_not_blank check (length(btrim(title)) > 0),
  constraint books_author_not_blank check (length(btrim(author)) > 0),
  constraint books_isbn_not_blank check (length(btrim(isbn)) > 0),
  constraint books_category_not_blank check (length(btrim(category)) > 0),
  constraint books_total_copies_valid check (total_copies >= 0),
  constraint books_available_copies_valid
    check (available_copies >= 0 and available_copies <= total_copies)
);

create table public.members (
  id uuid primary key default gen_random_uuid(),
  member_code text not null unique,
  name text not null,
  email text not null,
  phone text not null,
  created_at timestamptz not null default now(),

  constraint members_code_not_blank check (length(btrim(member_code)) > 0),
  constraint members_name_not_blank check (length(btrim(name)) > 0),
  constraint members_email_shape check (position('@' in email) > 1),
  constraint members_phone_not_blank check (length(btrim(phone)) > 0)
);

create table public.issues (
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
    check (return_date is null or return_date >= issue_date),
  constraint issues_fine_not_negative check (fine_amount >= 0)
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------

create index issues_book_id_idx on public.issues (book_id);
create index issues_member_id_idx on public.issues (member_id);
create index issues_return_date_idx on public.issues (return_date);
create index issues_due_date_active_idx
  on public.issues (due_date)
  where return_date is null;

-- ---------------------------------------------------------------------------
-- Issue and return functions
-- Both are security invoker: RLS still applies to the signed-in librarian.
-- Each function is one transaction, so a failure changes nothing.
-- ---------------------------------------------------------------------------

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

-- Only signed-in librarians may call the RPCs.
revoke all on function public.issue_book(uuid, uuid) from public;
revoke all on function public.return_book(uuid) from public;
grant execute on function public.issue_book(uuid, uuid) to authenticated;
grant execute on function public.return_book(uuid) to authenticated;

-- The RPCs run as the caller, so authenticated still needs table privileges.
-- Supabase grants these by default; the explicit grant keeps the intent clear.
grant select, insert, update, delete
  on public.books, public.members, public.issues
  to authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- Anonymous users get nothing. Authenticated librarians manage all records.
-- ---------------------------------------------------------------------------

alter table public.books enable row level security;
alter table public.members enable row level security;
alter table public.issues enable row level security;

create policy "Authenticated users manage books"
  on public.books
  for all
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated users manage members"
  on public.members
  for all
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated users manage issues"
  on public.issues
  for all
  to authenticated
  using (true)
  with check (true);
