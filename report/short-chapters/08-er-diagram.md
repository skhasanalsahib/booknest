# 8. ER diagram

The ER diagram shows `books` and `members` connected to `issues`. `issues.book_id` references `books.id`, and `issues.member_id` references `members.id`. Both relationships are one-to-many from book or member to issue records. `books.id`, `members.id`, and `issues.id` are primary keys. `books.isbn` and `members.member_code` are unique. Foreign keys use `ON DELETE RESTRICT`. Other fields describe book details, member contact details, loan dates, return status, and fine amount.

![Figure 8.1 Entity relationship diagram.](../diagrams/fig-3-2-er-diagram.png)

**Figure 8.1 Entity relationship diagram.**
`books` and `members` each connect to many `issues`; every issue has one book and one member; UUID keys identify rows and foreign keys preserve links.
