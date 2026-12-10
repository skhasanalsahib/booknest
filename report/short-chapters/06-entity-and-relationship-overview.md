# 6. Entity and relationship overview

A book can appear in many issue records, and a member can have many issue records. Each issue record belongs to exactly one book and one member. Over time, one book and one member can share several issue records; the `issues` table connects them in a many-to-many relationship. Book facts stay in `books`, member facts stay in `members`, and loan facts stay in `issues`. Internal `id` values are UUIDs. `books.isbn` and `members.member_code` are separate human-readable unique values. The available-copy counter is maintained; it is not a list of physical copies.

| Relationship | Cardinality | Foreign key |
| --- | --- | --- |
| `books` to `issues` | One book has many issues; one issue has one book. | `issues.book_id` references `books.id`. |
| `members` to `issues` | One member has many issues; one issue has one member. | `issues.member_id` references `members.id`. |
