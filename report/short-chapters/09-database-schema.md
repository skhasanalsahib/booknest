# 9. Database schema

The `books` table stores one row per title in the catalogue. `title`, `author`, `isbn`, and `category` are required. `author` holds a comma-separated display string for one or more authors; there is no separate author table. `total_copies` counts all copies. `available_copies` counts copies not currently issued. Both counts are integers, and database checks keep them between zero and total, with available not above total. `isbn` is unique. `id` and `created_at` are generated.

The `members` table stores one row per library member. `member_code` is a unique short identifier. `name`, `email`, `phone`, and `member_code` are required. `email` has a basic database `@` check; the app applies stricter validation. `id` and `created_at` are generated. Member login is not a field in this table; Supabase Auth stores the librarian login separately.

The `issues` table stores one loan record. `book_id` and `member_id` are required foreign keys. `issue_date` defaults to today. `due_date` is issue date plus 14 days. `return_date` is null for active loans and holds the return day after return. `fine_amount` starts at 0 and stores the final calculated fine for returned loans. Active loans show a current fine calculated from today and `due_date`. `fine_amount` cannot be negative. `id` is generated.
