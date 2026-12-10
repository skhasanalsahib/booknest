# 10. SQL CREATE TABLE statements

SQL (Structured Query Language) sends instructions to a database. BookNest uses PostgreSQL on Supabase, not MySQL. PostgreSQL uses `uuid`, `text`, `integer`, `numeric`, `timestamptz`, `date`, `CHECK`, `UNIQUE`, and generated UUID defaults. MySQL often uses `BIGINT`, `VARCHAR`, `AUTO_INCREMENT`, `TIMESTAMP`, and different function names. BookNest migrations use only the PostgreSQL forms.

The following statements are copied from `supabase/migrations/001_schema.sql`. The `public` schema name is part of the real project.

{{SQL_CREATE_TABLES}}

## issue_book function

1. `issue_book` first checks that a Supabase Auth user is signed in.
2. It checks that the requested book and member exist.
3. It rejects a member who already has 3 active loans.
4. It rejects a book whose `available_copies` is 0.
5. It inserts a loan for 14 days, sets `fine_amount` to 0, decreases `available_copies`, and returns the new issue; it runs in one transaction.

```sql
{{ISSUE_BOOK_SQL}}
```

## return_book function

1. `return_book` first checks that a Supabase Auth user is signed in.
2. It checks that the loan exists and has not already been returned.
3. It calculates `fine_amount` as `greatest(0, current_date - due_date) * 5`.
4. It sets `return_date` to `current_date`.
5. It adds one back to `available_copies`, returns the updated issue, and runs in one transaction.

```sql
{{RETURN_BOOK_SQL}}
```
