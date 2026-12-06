# BookNest — Requirements

## 1. Purpose

BookNest is a small Library Management Information System (LMIS) for a university
library. The librarian manages the catalogue, members, loans, returns, and overdue
fines from one web application. The project must use a real database and a live
deployment so that the team can demonstrate it and explain every part to faculty.

## 2. Actors

| Actor | Description |
| --- | --- |
| Librarian | The only human user. Signs in with email and password. Manages all records. |
| Supabase Auth | Verifies the librarian's credentials and issues the session. |
| Supabase Postgres | Stores data, enforces constraints, and runs issue/return transactions. |

There are no member accounts and no public sign-up. Members exist only as records
managed by the librarian.

## 3. Scope

### In scope

- Librarian login and logout.
- Dashboard summary counts.
- Book catalogue management.
- Member management.
- Issuing and returning books.
- Overdue loan tracking and fines.
- Empty, loading, and error states.
- Responsive and accessible UI.
- Supabase schema, Row Level Security (RLS), seed data, and Vercel deployment.

### Out of scope

- Member self-service or member login.
- Book reservations, waitlists, or renewals.
- Multiple branches or multiple librarians with different roles.
- Payment processing for fines.
- Barcode scanning, SMS/email notifications, or report exports.

## 4. Functional Requirements

| ID | Requirement |
| --- | --- |
| FR-01 | The librarian can sign in with email and password through Supabase Auth. |
| FR-02 | The librarian can sign out. The session is cleared and the login page is shown. |
| FR-03 | Unauthenticated visitors are redirected to `/login`; authenticated visitors to `/login` are redirected to `/dashboard`. |
| FR-04 | The dashboard shows the total number of book copies, active loans, overdue loans, and members, plus quick actions, top overdue loans, recent active loans, and collection health. |
| FR-05 | The librarian can add, edit, view, search, and delete books. ISBN is unique, and a book may have multiple authors. |
| FR-06 | The librarian can add, edit, view, search, and delete members. Member code is unique. |
| FR-07 | The librarian can issue an available book to a member who has fewer than 3 active loans. |
| FR-08 | The issue due date is automatically 14 days after the issue date. |
| FR-09 | Issuing a book atomically creates the loan and decreases available copies by one. |
| FR-10 | The librarian can return an active loan. This records the return date and restores one available copy. |
| FR-11 | A late return incurs a fine of 5 Tk per day after the due date; an on-time return has a fine of 0 Tk. |
| FR-12 | A book with zero available copies cannot be issued. |
| FR-13 | A book or member with loan history cannot be deleted. |
| FR-14 | The librarian can see overdue loans, the days late, and the current fine amount. |
| FR-15 | Active loans are labelled "Issued" (amber); completed loans are labelled "Returned" (teal). |
| FR-16 | Dates are displayed as `DD MMM YYYY`; amounts are displayed in Tk (`৳`). |
| FR-17 | All lists show a clear empty state; data-backed screens show a loading state. |
| FR-18 | The navigation shows Dashboard, Books, Members, Issue/Return, and Overdue, with an overdue count badge. |
| FR-19 | The header shows the current page title and quick actions for issuing, returning, adding a book, and adding a member. |
| FR-20 | The layout is responsive: the sidebar collapses to a menu on small screens. |

## 5. Non-Functional Requirements

| ID | Requirement |
| --- | --- |
| NFR-01 | Security: RLS is enabled on every table; only authenticated users can read or write data. |
| NFR-02 | Secrets: only the public key (anon or publishable) is used in the browser. The service-role key is never committed or shipped. |
| NFR-03 | Integrity: ISBN/member code uniqueness, foreign keys, copy-count checks, and issue/return transactions are enforced by Postgres. |
| NFR-04 | Usability: forms have visible labels and clear success/error messages; keyboard focus is always visible. |
| NFR-05 | Accessibility: colour contrast is sufficient, status is not conveyed by colour alone, and icons have accessible names. |
| NFR-06 | Responsiveness: usable from 360 px phones up to desktop. |
| NFR-07 | Performance: dashboard queries remain fast for a small library (hundreds of books, dozens of members). |
| NFR-08 | Deployability: runs on Vercel free tier with a Supabase free-tier project. |
| NFR-09 | Maintainability: small components, one data layer, descriptive names, no clever abstractions. |
| NFR-10 | Explainability: every business rule can be located in the SQL, data layer, or UI for the viva. |

## 6. Use Cases

### UC-01 — Librarian signs in

1. Visitor opens any protected page.
2. The proxy checks the Supabase session.
3. Without a session, the visitor is sent to `/login`.
4. The librarian enters email and password.
5. Supabase verifies the credentials and sets the session cookies.
6. The librarian lands on the dashboard.

### UC-02 — Librarian issues a book

1. The librarian chooses a book and a member.
2. The server validates that the book has an available copy.
3. The server validates that the member has fewer than 3 active loans.
4. The `issue_book` database function locks the relevant rows and creates the loan.
5. Due date is set to issue date + 14 days.
6. Available copies decrease by one.
7. The dashboard and lists refresh.

### UC-03 — Librarian returns a book

1. The librarian selects an active loan.
2. The `return_book` database function locks the loan, sets the return date, computes
   the fine, and restores one available copy.
3. The loan is labelled "Returned".
4. The fine is shown if the return was late.

### UC-04 — Librarian views overdue loans

1. The librarian opens Overdue.
2. The system lists active loans whose due date is before today.
3. Each row shows the member, book, days late, and current fine.

### UC-05 — Librarian maintains the catalogue and members

1. The librarian adds or edits a book or member.
2. The server validates required fields, unique ISBN/member code, and copy counts.
3. The librarian may delete a record only when it has no loan history.

## 7. Assumptions

- One library branch and one librarian role.
- The librarian's account is created manually in Supabase Auth.
- Public sign-up stays disabled.
- The library has a small dataset, so client-side pagination is not required at first.
- The deployment timezone is treated as UTC for "today"; dates are stored as SQL dates.
