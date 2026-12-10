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
