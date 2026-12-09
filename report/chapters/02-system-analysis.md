# Chapter 2. System analysis

## 2.1 Existing manual process and its problems

The repository does not record which physical register or paper workflow a
particular university library used before BookNest. A representative manual
process is therefore shown for analysis; `[TODO: confirm current process with
library staff]`. In that process, a librarian would write book details in a
catalogue register, write member details in a separate member register, issue a
book on a loan slip, write member code, book identifier, issue date, and due
date, and mark the slip when the book is returned. Copy counts would be updated
by hand. Late fines would be calculated from the due date.

Possible problems in that manual process are slow searching, separate records
that can disagree, a book marked available after it is issued, a returned copy
still shown as out, available counts that are too high or too low, a forgotten
14-day due date, inconsistent late-fine arithmetic, duplicate ISBN or member
code, exceeding three active loans, deletion of a member or book with loan
history, and overdue books that are not noticed. These are problems BookNest is
designed to reduce. They are not claims about measurements from a particular
library.

## 2.2 Actors

| Actor | Description |
| --- | --- |
| Librarian | The only human application user. Signs in, manages books and members, issues and returns books, views overdue loans, and uses the dashboard. |
| Library member | A person or student represented by a member record. Does not sign in to BookNest. Members are managed by the librarian. |
| Supabase Auth | Verifies librarian email and password and issues an authenticated session. |
| Supabase PostgreSQL | Stores data, applies constraints, runs issue and return transactions, applies triggers, and enforces RLS. |
| Vercel | Hosts the Next.js production build. |
| Anonymous visitor | Can reach login but cannot read or change protected library data. |

Table 2.1: Actors.

## 2.3 Functional requirements

Requirements below follow `docs/requirements.md` and checks against `app/`,
`components/`, `lib/actions/`, `lib/data/`, and `supabase/migrations/`. Details
that differ from repository documents are listed in the final mismatch report.

| ID | Requirement | BookNest implementation |
| --- | --- | --- |
| FR-01 | Librarian signs in with email and password through Supabase Auth. | `login` server action; `/login`. |
| FR-02 | Librarian signs out; session is cleared; login page is shown. | `logout` server action; sidebar logout. |
| FR-03 | Unauthenticated visitors go to `/login`; signed-in users opening `/login` go to `/dashboard`. | `proxy.ts`; authenticated layout; `getCurrentUser`. |
| FR-04 | Dashboard shows total book copies, active loans, overdue loans, members, quick actions, top overdue loans, recent active loans, collection health. | `/dashboard`; `getDashboardOverview`. |
| FR-05 | Librarian can add, edit, view, search, delete books; ISBN unique; multiple authors. | Books pages; `BookForm`; `getBooks`; book actions. Delete is blocked by loan history. |
| FR-06 | Librarian can add, edit, view, search, delete members; member code unique. | Members pages; `MemberForm`; `getMembers`; member actions. Delete is blocked by loan history. |
| FR-07 | Issue an available book to a member with fewer than 3 active loans. | `issue_book`; Issue Book form. |
| FR-08 | Due date is automatically 14 days after issue date. | PostgreSQL `issue_book`; check constraint. |
| FR-09 | Issuing atomically creates loan and decreases available copies by one. | `issue_book` transaction. |
| FR-10 | Return active loan; record return date; restore one available copy. | `return_book`. |
| FR-11 | Late return incurs 5 Tk per day after due date; on-time return has 0. | `return_book`; `current_fine`. |
| FR-12 | Book with zero available copies cannot be issued. | `available_copies` check; issue-picker filter. |
| FR-13 | Book or member with loan history cannot be deleted. | `ON DELETE RESTRICT`; clear app error. |
| FR-14 | Overdue active loans show days late and current fine. | `/overdue`; `getOverdueDesk`. |
| FR-15 | Active loans labelled Issued; completed loans labelled Returned in repository requirements. | Active loans show `Issued`. Returns show success. Returned loans leave active lists; no separate returned-loan list was found. See mismatch report. |
| FR-16 | Dates display as DD MMM YYYY; amounts display in Tk. | `formatDate`; `formatMoney`; actual money symbol is `৳`, not literal `Tk`, with `Tk` in rule text. |
| FR-17 | Lists show clear empty state; data screens show loading state. | Empty components; Suspense skeletons. |
| FR-18 | Navigation shows Dashboard, Books, Members, Issue/Return, Overdue with overdue count. | `Sidebar`. |
| FR-19 | Header shows page title and quick actions for issue, return, add book, add member. | `Header`. |
| FR-20 | Responsive sidebar on small screens. | Mobile menu, overlay, Escape key, backdrop, link close. |

Table 2.2: Functional requirements.

## 2.4 Non-functional requirements

| ID | Requirement |
| --- | --- |
| NFR-01 | RLS on every table; only authenticated users can read or write. |
| NFR-02 | Public key only in browser; no service-role key; no committed secrets. |
| NFR-03 | PostgreSQL integrity: uniqueness, foreign keys, copy checks, transactions. |
| NFR-04 | Visible labels, clear messages, keyboard focus, useful success and error states. |
| NFR-05 | Sufficient contrast, status not conveyed by colour alone, accessible icons. Repository records this requirement; full manual audit is listed as test work. |
| NFR-06 | Usable at 360 px phones and desktop; actual screenshot still needed. |
| NFR-07 | Small-library performance: hundreds of books, dozens of members. |
| NFR-08 | Vercel free tier with Supabase free tier in repository documentation; current external pricing is not verified. |
| NFR-09 | Small readable components, one data layer, clear names. |
| NFR-10 | Every business rule can be located in SQL, data layer, or UI. |

Table 2.3: Non-functional requirements.

## 2.5 Use cases

![Figure 2.1: Librarian use case diagram](../diagrams/fig-2-1-use-case.png)

**Figure 2.1: Librarian use case diagram.** Source:
`report/diagrams/fig-2-1-use-case.mmd`.

| Use case | Actor | Main flow | Important result or exception |
| --- | --- | --- | --- |
| UC-01 Sign in | Librarian | Open protected page; sign in with confirmed account. | Session cookies; `/dashboard`. Wrong password or unconfirmed account gives clear error. |
| UC-02 View dashboard | Librarian | Open `/dashboard`. | Live counts, overdue items, recent loans, health, quick actions. Empty state if no books/members. |
| UC-03 Manage books | Librarian | Search; add; edit; delete unused book. | Book saved or clear validation error. Duplicate ISBN rejected. History blocks delete. |
| UC-04 Manage members | Librarian | Search; add; edit; delete unused member. | Member saved or clear validation error. Duplicate code rejected. History blocks delete. |
| UC-05 Issue book | Librarian | Choose available book and eligible member. | Loan created; `available_copies` decreases; due date set. No-copy, max-loans, missing records, invalid IDs rejected. |
| UC-06 Return book | Librarian | Choose active loan and return it. | `return_date` set; copy restored; fine calculated. Already returned or missing loan rejected. |
| UC-07 View overdue | Librarian | Open Overdue; inspect days late and fine; return if desired. | Overdue active loans sorted oldest first; all-clear state if none. |
| UC-08 Sign out | Librarian | Choose logout. | Session cleared; `/login`. |

Table 2.4: Main use cases.

## 2.6 Feasibility

### Technical feasibility

The required web, auth, database, transaction, trigger, RLS, and deployment
features are supported by Next.js, Supabase PostgreSQL, Supabase Auth, and
Vercel. BookNest keeps business-critical checks in PostgreSQL. The repository
contains migration SQL and seed data. `npm run lint`, `npx tsc --noEmit`, and
`npm run build` have passed in recorded project checks; a separate check was run
for this report. Authenticated production testing on real Supabase data remains
required. PostgreSQL does not require XAMPP or MySQL.

### Economic feasibility

No separate commercial application license is required by the source. The
project documentation names Vercel and Supabase free tiers, but current pricing,
regional costs, usage limits, backup plans, and the account's actual billing
status were not verified. `[TODO: confirm current pricing and selected plans]`.
Estimated hardware cost is not invented. A team needs only computer access, a
Supabase account, a Vercel account, and a Git repository for the documented
deployment.

### Operational feasibility

One librarian can operate the screens after a short introduction. Deployment
requires creating a Supabase project, running migration `001`, then `002`,
optionally adding demo data, creating a confirmed librarian account, disabling
public sign-up, setting Vercel environment variables, and testing production.
Daily operation needs accurate member codes, ISBNs, copy totals, returns, and
overdue checks. Backups, staff training, real library policy, and acceptance
testing are `[TODO: confirm with library staff]`. No payment processing or
member self-service is included.
