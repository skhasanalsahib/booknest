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
