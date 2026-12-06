-- BookNest: keep copy counts consistent when total_copies changes.
-- Run this after 001_schema.sql. Safe to run again.

create or replace function public.sync_available_copies()
returns trigger
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_active_copies integer;
begin
  -- Copies currently on loan = old total - old available.
  v_active_copies := old.total_copies - old.available_copies;

  if new.total_copies < v_active_copies then
    raise exception
      'Total copies cannot be lower than the number of active loans (%).',
      v_active_copies
      using errcode = 'P0001';
  end if;

  if new.total_copies <> old.total_copies then
    new.available_copies := new.total_copies - v_active_copies;
  end if;

  return new;
end;
$$;

drop trigger if exists books_sync_available_copies on public.books;

create trigger books_sync_available_copies
before update of total_copies on public.books
for each row
execute function public.sync_available_copies();
