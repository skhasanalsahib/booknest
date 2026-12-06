# BookNest — Test Cases

Status values: `Not run`, `Pass`, `Fail`, `Blocked`. All cases start as `Not run`.
Run database cases in the Supabase SQL editor with a real signed-in session or through
the app once the relevant module exists.

| ID | Scenario | Steps | Expected result | Status |
| --- | --- | --- | --- | --- |
| TC-01 | Valid librarian login | Open `/login`, enter the librarian email and correct password, submit. | Redirect to `/dashboard`; shell and summary cards render. | Not run |
| TC-02 | Invalid login | Enter a wrong password and submit. | Stay on `/login`; clear "Incorrect email or password" message; no session. | Not run |
| TC-03 | Unauthenticated access | Sign out, then open `/dashboard`, `/books`, `/members`, `/issues`, `/overdue`. | Each request redirects to `/login`. | Not run |
| TC-04 | Authenticated login page | While signed in, open `/login`. | Redirect to `/dashboard`. | Not run |
| TC-05 | Dashboard counts | Seed the database, sign in, open Dashboard. | Four cards show total copies, active loans, overdue loans, and members matching the seed. | Not run |
| TC-06 | Dashboard empty state | Clear the three tables, sign in, open Dashboard. | Cards show `0`; a friendly empty-library message appears; no crash. | Not run |
| TC-07 | Issue sets 14-day due date | Seed data, call `issue_book` for an available book and eligible member. | New issue has `issue_date = current_date` and `due_date = current_date + 14`. | Not run |
| TC-08 | Issue decrements copies | Note `available_copies`, issue one copy, read the book row again. | `available_copies` is exactly one lower. | Not run |
| TC-09 | No copies available | Set a book to `available_copies = 0`, call `issue_book`. | Function raises "No copies available"; no issue row; copies stay 0. | Not run |
| TC-10 | Maximum three active loans | Issue three different available books to one member, then attempt a fourth. | First three succeed; fourth raises "already has 3 active loans"; no fourth row. | Not run |
| TC-11 | Return on time | Return an active loan before or on its due date. | `return_date` is set; `fine_amount = 0`; available copies increase by one. | Not run |
| TC-12 | Return late fine | Return a loan `n > 0` days after its due date. | `fine_amount = n * 5`; return date is set; available copies increase by one. | Not run |
| TC-13 | Double return blocked | Call `return_book` twice for the same loan. | Second call raises "already been returned"; copies increase only once. | Not run |
| TC-14 | Cannot issue with invalid book | Call `issue_book` with a random UUID book. | Function raises "Book not found"; no data changes. | Not run |
| TC-15 | Cannot issue with invalid member | Call `issue_book` with a valid book and random member UUID. | Function raises "Member not found"; no data changes. | Not run |
| TC-16 | Unique ISBN | Insert two books with the same ISBN. | Second insert fails with a unique violation. | Not run |
| TC-17 | Unique member code | Insert two members with the same `member_code`. | Second insert fails with a unique violation. | Not run |
| TC-18 | Copy-count constraint | Update a book so `available_copies > total_copies` or `< 0`. | Update is rejected by the check constraint. | Not run |
| TC-19 | Delete book with active loan | Delete a book referenced by an active issue. | Delete is rejected by the foreign key; app shows a clear message. | Not run |
| TC-20 | Delete member with active loan | Delete a member referenced by an active issue. | Delete is rejected by the foreign key; app shows a clear message. | Not run |
| TC-21 | Overdue count | Have 2 active loans past due and 1 active loan due today. | Dashboard counts 2 overdue; the due-today loan is not overdue. | Not run |
| TC-22 | RLS blocks anonymous reads | Using the public key without a session, select from `books`, `members`, `issues`. | Queries are rejected with permission denied; no rows are exposed. | Not run |
| TC-23 | RLS blocks anonymous RPC | Using the public key without a session, call `issue_book`. | Call fails because execution is not granted to anon / no authenticated user. | Not run |
| TC-24 | Date and money format | Open a screen that shows a date and a fine. | Date is `DD MMM YYYY`; money uses Tk (`৳`). | Not run |
| TC-25 | Mobile navigation | Open the app at 360 px width and tap the menu button. | Sidebar opens as an overlay; backdrop and close button work; choosing a link closes it. | Not run |
| TC-26 | Empty and loading states | Throttle the network and open Dashboard; then view an empty list module. | Skeleton appears while counts load; lists show a useful empty state. | Not run |
| TC-27 | Accessibility basics | Tab through login, sidebar, header, and cards. | Focus is always visible; form fields have labels; icon buttons have names. | Not run |
| TC-28 | Build and lint | Run `npm run lint` and `npm run build`. | Both exit successfully with no errors. | Not run |
| TC-29 | Books list and search | Open `/books`; search by title, author, ISBN, and category. | Matching books appear; no-match search shows the empty-search message; clear returns the full list. | Not run |
| TC-30 | Add book | Open `/books/new`, enter valid details, submit. | Success notice appears; the book is in the list; available copies equal total copies. | Not run |
| TC-31 | Duplicate ISBN | Add a book with an existing ISBN. | Form stays open; ISBN field shows a unique-ISBN error; no second row is created. | Not run |
| TC-32 | Edit book and copies | Edit a book title and raise total copies above active loans. | Details update; available copies rise by the same amount as total; active loans are preserved. | Not run |
| TC-33 | Lower total below active loans | Edit a book with active loans and set total copies below the active count. | Form shows an error; total and available copies stay unchanged. | Not run |
| TC-34 | Delete book without history | Create an unused book, then delete it and confirm. | Book disappears; success notice appears; dashboard total books drops. | Not run |
| TC-35 | Delete book with history | Try to delete a seeded book that has loan history. | Delete is rejected; row stays; clear loan-history message appears. | Not run |
