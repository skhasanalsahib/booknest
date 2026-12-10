# 7. Data flow diagram

The librarian sends login, book, member, issue, return, search, and view requests to BookNest. BookNest checks the session, validates input, reads or updates `books`, `members`, and `issues`, and uses Supabase Auth for login. Results returned include dashboard counts, catalogue, member details, active loans, overdue items, success messages, errors, due dates, and fines. Supabase PostgreSQL stores data. Normal app use does not let the librarian query the database directly.

![Figure 7.1 Data flow diagram level 0.](../diagrams/fig-3-3-dfd-level-0.png)

**Figure 7.1 Data flow diagram level 0.**
It shows BookNest receiving librarian requests and exchanging data with the database; authentication and library data move through BookNest, not a separate public path.
