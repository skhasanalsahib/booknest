# BookNest: Web-based Library Management Information System

**Project title:** BookNest: Web-based Library Management Information System
**Course:** [TODO: course name and code]
**University / department:** [TODO: university, department]
**Semester and submission date:** [TODO: semester, date]
**Submitted to:** [TODO: faculty name and designation]
**Group number and section:** [TODO: group, section]

**Faculty formatting rules:** none given
**Expected diagrams:** unknown

| Member | Contribution |
| --- | --- |
| [Name, ID] | TODO |
| [Name, ID] | TODO |
| [Name, ID] | TODO |

**Member list:** [Name, ID] x N

---

## Cover page notes

This report describes the BookNest repository. Project details marked `[TODO]`
must be completed before printing. No key, password, environment value, or secret
is included.

---

## Declaration

We, the undersigned students of [TODO: department], hereby declare that this
project report, titled **BookNest: Web-based Library Management Information
System**, is the result of work done by our group. The repository source code,
SQL migrations, documentation, diagrams, and tests summarized in this report were
checked before submission. No claim in this report is intentionally false.
Material taken from other sources must be cited in the References chapter.

We declare that no part of this project report has been copied from another
group. We understand that any part found to be copied without proper
acknowledgement may be rejected.

**Group number and section:** ____________________________________

**Submission date:** ____________________________________________

| Member name | Student ID | Signature |
| --- | --- | --- |
|  |  |  |
|  |  |  |
|  |  |  |

---

## Acknowledgement

We thank [TODO: faculty name and designation] for guidance and feedback. We
thank [TODO: course instructors, teaching assistants, project teammates, family
or other persons] for support during this project. We acknowledge the official
documentation listed in the References chapter for technical reference. Any
remaining mistakes are our own.

**Signature:** ________________________________________________

---

## Abstract

BookNest is a web-based Library Management Information System for a small
university library. One librarian can manage book titles, multiple authors,
copy counts, members, issue dates, return dates, and late fines. Books cannot
be issued when no copy is available. A member may hold at most three active
loans. Each loan lasts 14 days. A late return incurs 5 Tk for every full day
after the due date. PostgreSQL constraints, foreign keys, transactions,
triggers, Row Level Security, and the `issue_book` and `return_book` functions
protect data correctness. The system uses Next.js, React, TypeScript, Tailwind
CSS, Supabase PostgreSQL, Supabase Auth, and Vercel. It provides a dashboard,
book and member CRUD, search, issue and return, overdue tracking, responsive
navigation, and loading, empty, and error states. Testing is reported only
where repository records or newly run checks show a result. This report does
not claim unperformed live or authenticated tests.

---

## Table of contents

- [Chapter 1. Introduction](#chapter-1-introduction)
  - [1.1 Background](#11-background)
  - [1.2 Problem statement](#12-problem-statement)
  - [1.3 Objectives](#13-objectives)
  - [1.4 Scope](#14-scope)
    - [Included](#included)
    - [Limitations](#limitations)
  - [1.5 Report outline](#15-report-outline)
- [Chapter 2. System analysis](#chapter-2-system-analysis)
  - [2.1 Existing manual process and its problems](#21-existing-manual-process-and-its-problems)
  - [2.2 Actors](#22-actors)
  - [2.3 Functional requirements](#23-functional-requirements)
  - [2.4 Non-functional requirements](#24-non-functional-requirements)
  - [2.5 Use cases](#25-use-cases)
  - [2.6 Feasibility](#26-feasibility)
    - [Technical feasibility](#technical-feasibility)
    - [Economic feasibility](#economic-feasibility)
    - [Operational feasibility](#operational-feasibility)
- [Chapter 3. System design](#chapter-3-system-design)
  - [3.1 System architecture](#31-system-architecture)
  - [3.2 Relationships in plain words](#32-relationships-in-plain-words)
  - [3.3 Data dictionary](#33-data-dictionary)
    - [Books table](#books-table)
    - [Members table](#members-table)
    - [Issues table](#issues-table)
  - [3.4 Business rules](#34-business-rules)
  - [3.5 Issue Book flowchart](#35-issue-book-flowchart)
  - [3.6 Return Book flowchart](#36-return-book-flowchart)
  - [3.7 Issue and return sequence](#37-issue-and-return-sequence)
  - [3.8 Data flow diagram level 0](#38-data-flow-diagram-level-0)
  - [3.9 Data flow diagram level 1](#39-data-flow-diagram-level-1)
  - [3.10 Module diagram](#310-module-diagram)
  - [3.11 Security design](#311-security-design)
    - [Login and session](#login-and-session)
    - [Route protection](#route-protection)
    - [Database protection](#database-protection)
    - [Data integrity and safe operation](#data-integrity-and-safe-operation)
  - [3.12 UI design](#312-ui-design)
    - [Layout](#layout)
    - [Visual style](#visual-style)
    - [Forms and feedback](#forms-and-feedback)
- [Chapter 4. Implementation](#chapter-4-implementation)
  - [4.1 Tools and versions](#41-tools-and-versions)
  - [4.2 Folder structure](#42-folder-structure)
  - [4.3 Module implementation](#43-module-implementation)
    - [Main modules](#main-modules)
    - [Books](#books)
    - [Members](#members)
    - [Issue Book](#issue-book)
    - [Return Book](#return-book)
    - [Overdue](#overdue)
    - [Shared request date](#shared-request-date)
  - [4.4 `issue_book` database function in plain language](#44-issuebook-database-function-in-plain-language)
  - [4.5 `return_book` database function in plain language](#45-returnbook-database-function-in-plain-language)
  - [4.6 Copy-count trigger in plain language](#46-copy-count-trigger-in-plain-language)
  - [4.7 Short code and SQL excerpts](#47-short-code-and-sql-excerpts)
    - [Server action calls `issue_book`](#server-action-calls-issuebook)
    - [Server action calls `return_book`](#server-action-calls-returnbook)
    - [SQL return calculation](#sql-return-calculation)
    - [SQL issue checks and insert](#sql-issue-checks-and-insert)
    - [Book create insert](#book-create-insert)
  - [4.8 Screenshots](#48-screenshots)
  - [4.9 Deployment on Supabase and Vercel](#49-deployment-on-supabase-and-vercel)
    - [Supabase database setup](#supabase-database-setup)
    - [Local environment](#local-environment)
    - [Vercel](#vercel)
    - [Source control](#source-control)
- [Chapter 5. Testing](#chapter-5-testing)
  - [5.1 Testing approach](#51-testing-approach)
    - [Tests run for this report](#tests-run-for-this-report)
    - [Source review](#source-review)
  - [5.2 Automated checks available in repository](#52-automated-checks-available-in-repository)
  - [5.3 Scenario test cases](#53-scenario-test-cases)
  - [5.4 Conditional verification checklist for live testing](#54-conditional-verification-checklist-for-live-testing)
  - [5.5 Known test limitations](#55-known-test-limitations)
- [Chapter 6. Conclusion and future work](#chapter-6-conclusion-and-future-work)
  - [6.1 Conclusion](#61-conclusion)
  - [6.2 Remaining limitations](#62-remaining-limitations)
  - [6.3 Realistic future work](#63-realistic-future-work)
- [References](#references)
  - [Official technical documentation](#official-technical-documentation)
  - [Repository sources](#repository-sources)
  - [Standard report wording sources](#standard-report-wording-sources)
  - [Figures and tables](#figures-and-tables)
- [Appendix](#appendix)
  - [Appendix A. Full schema SQL](#appendix-a-full-schema-sql)
  - [Appendix B. Screenshot checklist](#appendix-b-screenshot-checklist)
  - [Appendix C. Known mismatches between docs and code](#appendix-c-known-mismatches-between-docs-and-code)
  - [Appendix D. TODOs and unconfirmed items](#appendix-d-todos-and-unconfirmed-items)
    - [Required project details](#required-project-details)
    - [Required testing evidence](#required-testing-evidence)
    - [Required production confirmation](#required-production-confirmation)
    - [Report build notes](#report-build-notes)

## List of figures

- Figure 1.1: BookNest system overview
- Figure 2.1: Librarian use case diagram
- Figure 3.1: BookNest system architecture
- Figure 3.2: BookNest entity relationship diagram
- Figure 3.3: Issue Book flowchart
- Figure 3.4: Return Book flowchart
- Figure 3.5: Issue and return sequence diagram
- Figure 3.6: DFD level 0
- Figure 3.7: DFD level 1
- Figure 3.8: BookNest module diagram
- Figure 4.1: Login screenshot
- Figure 4.2: Dashboard screenshot
- Figure 4.3: Books list screenshot
- Figure 4.4: Add book screenshot
- Figure 4.5: Members screenshot
- Figure 4.6: Issue book screenshot
- Figure 4.7: Return book with fine screenshot
- Figure 4.8: Overdue list screenshot
- Figure 4.9: Mobile view screenshot

## List of tables

- Table 2.1: Actors.
- Table 2.2: Functional requirements.
- Table 2.3: Non-functional requirements.
- Table 2.4: Main use cases.
- Table 3.1: `books` table.
- Table 3.2: `members` table.
- Table 3.3: `issues` table.
- Table 3.4: Business rules.
- Table 4.1: Tools and versions.
- Table 4.2: Folder structure.
- Table 4.3: Main modules.
- Table 5.1: Recorded scenario test summary.
- Table 5.2: Checks run for this report.
- Table 5.3: Scenario coverage without inventing results.

## Source documents checked

The report is based on `CLAUDE.md`, `README.md`, `docs/*.md`, `supabase/`
migration SQL, `supabase/seed.sql`, `app/`, `components/`, `lib/`, `package.json`,
and `proxy.ts`. `.env`, `.env.local`, Vercel environment variables, live
Supabase data, and secrets are not read or printed.

---

# Chapter 1. Introduction

## 1.1 Background

A library must record what it owns, who can borrow, which copies are out, when
books are due, which books are late, and what fine a return produces. These
records affect daily service. A member cannot borrow when no copy is available.
A librarian must not issue more than the allowed number of loans. Late returns
must produce a consistent fine. When copy counts and loan history disagree,
the library cannot tell which books are really available.

BookNest is a web-based Library Management Information System for a small
university library. It gives one librarian a catalogue, member directory,
circulation desk, overdue list, and dashboard in one place. The repository uses
Next.js for the web interface and server actions, Supabase PostgreSQL for stored
records and rules, Supabase Auth for librarian login, and Vercel for hosting.
The project is a university semester project. It is not a full integrated
library system.

Figure 1.1 shows the main parts of the system.

![Figure 1.1: BookNest system overview](../diagrams/fig-1-1-system-overview.png)

**Figure 1.1: BookNest system overview.** Source:
`report/diagrams/fig-1-1-system-overview.mmd`.

## 1.2 Problem statement

Small libraries often keep books, member names, loan slips, return dates, and
fines in separate registers. A loan can then be recorded twice, a returned book
can still appear issued, available-copy counts can become wrong, or a late fine
can be calculated inconsistently. Searching for a member or book also takes
longer when records are scattered.

BookNest addresses that problem. It stores books, members, and loans in
PostgreSQL. The librarian can search records, issue an available copy, return an
active loan, see which loans are overdue, and read dashboard totals. Database
checks and transactions reduce the chance of inconsistent records. The current
manual process itself has not been separately observed; Chapter 2 describes a
representative manual process for analysis and marks confirmation as `[TODO]`.

## 1.3 Objectives

The project has these objectives:

1. Build a responsive web interface for a single librarian.
2. Provide secure login and logout through Supabase Auth.
3. Show dashboard counts, recent active loans, overdue items, and collection
   health.
4. Let the librarian add, view, search, edit, and delete books when no loan
   history blocks deletion.
5. Store book title, comma-separated authors, unique ISBN, category, total
   copies, and available copies.
6. Let the librarian add, view, search, edit, and delete members when no loan
   history blocks deletion.
7. Store unique member code, name, email, phone, and creation time.
8. Issue an available copy to a member with fewer than three active loans.
9. Set issue date automatically and set due date to issue date plus 14 days.
10. Record returns and restore one available copy.
11. Calculate a late fine of 5 Tk per full day after the due date.
12. Keep copy counts consistent when loans are issued, returned, or total copies
    are changed.
13. Prevent duplicate ISBN and duplicate member code values.
14. Protect anonymous users with Row Level Security.
15. Provide empty, loading, error, and success states.
16. Support phones and desktop screens.
17. Document database, architecture, setup, testing, and deployment.

## 1.4 Scope

### Included

- Librarian-only access; there is no member login or public sign-up.
- Books catalogue and copy tracking.
- Multiple authors entered as one comma-separated list.
- Members directory.
- Issue Book and Return Book.
- Active and overdue loan views.
- Current fine display and final fine recording.
- Late fine calculation.
- Book and member CRUD where permitted by loan-history constraints.
- Supabase migration SQL and optional sample data.
- Vercel deployment.
- Project report, diagrams, testing checklist, and printable output.

### Limitations

The repository does not implement member accounts, reservations, renewals,
waitlists, payment processing for fines, barcode scanning, email or SMS
reminders, report exports, multi-branch operation, multiple librarian roles,
individual physical-copy tracking, or automatic physical inventory checks.
Authenticated users in the current database policy can access all library
records; the project does not separate librarian permissions. No automated
Jest, Vitest, or Playwright test suite is present. Live production testing,
member details, group details, screenshots, and unrecorded test results remain
for the group. Sample data is optional and must not replace real records.

## 1.5 Report outline

Chapter 2 examines users, requirements, use cases, and feasibility. Chapter 3
describes database and system design. Chapter 4 explains implementation and
deployment. Chapter 5 reports testing without inventing results. Chapter 6
summarizes conclusions and future work. References and appendix material follow.

---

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

---

# Chapter 3. System design

## 3.1 System architecture

BookNest has three main layers. The browser renders pages and forms. Next.js on
Vercel renders Server Components, runs Server Actions, checks sessions, and calls
Supabase. Supabase Auth stores librarian authentication. Supabase PostgreSQL
stores `books`, `members`, `issues`, constraints, indexes, triggers, SQL
functions, and RLS policies.

The request-time reads are placed inside Suspense because Next.js Cache
Components is enabled. Presentational components receive data; database calls
are kept in `lib/data/`. Mutations are in `lib/actions/`. The Supabase client is
created in `lib/supabase/`. `proxy.ts` refreshes session cookies and performs an
optimistic route check. Server pages and actions verify `getCurrentUser()` again.
No service-role key is used.

![Figure 3.1: BookNest system architecture](../diagrams/fig-3-1-architecture.png)

**Figure 3.1: BookNest system architecture.** Source:
`report/diagrams/fig-3-1-architecture.mmd`.

## 3.2 Relationships in plain words

- A **book** is a title record. It can have many loan records over time.
- A **member** can borrow many books over time.
- An **issue**, called a loan record, connects exactly one book to exactly one
  member.
- A loan has `book_id`, which points to `books.id`.
- A loan has `member_id`, which points to `members.id`.
- Several loans can refer to the same book or member.
- A book and a member can have a many-to-many relationship over time through
  many `issues` rows. There is no direct book-member table.
- `return_date` empty means active. `return_date` non-empty means returned.
- `books.total_copies` is total owned copy count. `books.available_copies` is
  currently unborrowed copy count. `available_copies` must stay between zero and
  `total_copies`.
- Book authors are not a separate table. `books.author` contains one name or a
  comma-separated list.
- `members.member_code` is the human-readable unique member code. `members.id`
  is the internal UUID. `members.name` is not an ID.
- Foreign keys use `ON DELETE RESTRICT`; a book or member with active or
  returned loan history cannot be deleted.

![Figure 3.2: BookNest entity relationship diagram](../diagrams/fig-3-2-er-diagram.png)

**Figure 3.2: BookNest entity relationship diagram.** Source:
`report/diagrams/fig-3-2-er-diagram.mmd`.

## 3.3 Data dictionary

### Books table

| Column | Type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | `uuid` | Primary key; `gen_random_uuid()`; not null. | Internal book identifier. |
| `title` | `text` | Not null; not blank; app maximum 200 characters. | Book title. |
| `author` | `text` | Not null; not blank; app accepts up to 10 comma-separated authors, 100 characters each. | Author display string; no separate author table. |
| `isbn` | `text` | Not null; not blank; unique; app checks ISBN-10 or ISBN-13 format. | Book ISBN. Hyphens and spaces are removed by app; letters are uppercased. |
| `category` | `text` | Not null; not blank; app maximum 80 characters. | Subject or shelf category. |
| `total_copies` | `integer` | Not null; `>= 0`; app add/edit requires 1 to 10,000. Schema default is 1; app supplies value. | Total physical copies owned. |
| `available_copies` | `integer` | Not null; `0 <= available_copies <= total_copies`. | Copies currently available. App sets initial value; issue/return and copy-total trigger maintain it. |
| `created_at` | `timestamptz` | Not null; default `now()`. | Record creation time. |

Table 3.1: `books` table.

### Members table

| Column | Type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | `uuid` | Primary key; `gen_random_uuid()`; not null. | Internal member identifier. |
| `member_code` | `text` | Not null; not blank; unique; app accepts 2 to 20 uppercase letters, numbers, hyphens. | Human-readable library member code. |
| `name` | `text` | Not null; not blank; app maximum 200 characters. | Member name. |
| `email` | `text` | Not null; PostgreSQL checks `@` in non-empty address; app checks valid email and maximum 200. | Contact email. Not unique. |
| `phone` | `text` | Not null; not blank; app checks safe phone format and length. | Contact phone. |
| `created_at` | `timestamptz` | Not null; default `now()`. | Record creation time. |

Table 3.2: `members` table.

### Issues table

| Column | Type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | `uuid` | Primary key; `gen_random_uuid()`; not null. | Internal loan identifier. |
| `book_id` | `uuid` | Not null; foreign key to `books.id`; `ON DELETE RESTRICT`. | Book borrowed. |
| `member_id` | `uuid` | Not null; foreign key to `members.id`; `ON DELETE RESTRICT`. | Member borrowing. |
| `issue_date` | `date` | Not null; default `current_date`. | Loan start date. |
| `due_date` | `date` | Not null; default `current_date + 14`; check `due_date = issue_date + 14`. | Return due date. |
| `return_date` | `date` | Null allowed; check `return_date is null or return_date >= issue_date`. | Null means active. Returned loans have return date. |
| `fine_amount` | `numeric(10,2)` | Not null; default 0; check `fine_amount >= 0`. | Late fine. `return_book` calculates it. Active loans show `current_fine`, which is separate from stored `fine_amount`. |

Table 3.3: `issues` table.

**Indexes.** `issues_book_id_idx`, `issues_member_id_idx`,
`issues_return_date_idx`, and partial `issues_due_date_active_idx` on `due_date`
where `return_date is null`. Unique constraints on `books.isbn` and
`members.member_code` create unique indexes.

**Migration 002.** `books_sync_available_copies` runs before `total_copies`
updates. It computes active copies as `old.total_copies - old.available_copies`.
It rejects a new total below active copies. It sets `available_copies` to new
total minus active copies when total changes. It does not interfere with
issue/return changes to `available_copies`. The migration is safe to re-run.

## 3.4 Business rules

| Rule | Explanation |
| --- | --- |
| 14-day loan | `due_date = issue_date + 14`. Due date is set by `issue_book`. |
| Late fine | `fine = greatest(0, current_date - due_date) * 5`. The unit is Tk per full late day. Display uses `৳`. |
| On-time return | `return_date <= due_date` gives `fine_amount = 0`. |
| Late return | `n` full days after due date gives `fine_amount = n * 5`. |
| Active loan limit | A member with 3 rows where `return_date is null` cannot receive another loan. |
| Availability | `available_copies` must be greater than 0 before issue. Issue subtracts one. Return adds one. |
| Copy totals | `0 <= available_copies <= total_copies`. Total changes cannot break this. Total cannot be lowered below active loans. |
| Double return | `return_book` rejects a loan whose `return_date` is already set. |
| Required data | Book title, authors, ISBN, category; member code, name, email, phone. App adds stricter validation. |
| Uniqueness | Book ISBN and member code are unique. |
| Book history | No delete from `books` if any `issues` row references it. |
| Member history | No delete from `members` if any `issues` row references it. |
| Atomic issue | Locking, checks, insert, copy decrement are one transaction. |
| Atomic return | Locking, checks, return update, fine, copy increment are one transaction. |
| Concurrency | `FOR UPDATE` locks prevent two requests from taking the last copy or exceeding the loan limit. |
| Authentication | `issue_book`, `return_book`, app mutations, reads require a current user. |
| Currency | Fine values are `numeric(10,2)`, displayed in Tk (`৳`) with two decimal places. |
| Dates | SQL dates are stored without time-of-day. Display format is `DD MMM YYYY`. App uses UTC calendar dates; repository assumes UTC. |
| Multiple authors | Stored as a comma-separated display string. Not separately tracked. |

Table 3.4: Business rules.

## 3.5 Issue Book flowchart

![Figure 3.3: Issue Book flowchart](../diagrams/fig-3-5-issue-book-flow.png)

**Figure 3.3: Issue Book flowchart.** Source:
`report/diagrams/fig-3-5-issue-book-flow.mmd`.

**Steps.** The librarian chooses a book and member. The server checks login and
UUIDs. PostgreSQL checks that book and member exist. It locks both rows. It
counts active loans. It rejects 3 or more active loans. It rejects no available
copy. It inserts an `issues` row with `issue_date = current_date`, `due_date =
current_date + 14`, `return_date = null`, `fine_amount = 0`. It decreases
`available_copies`. It revalidates related pages. Any failure stops the
transaction; no partial loan or copy change remains.

## 3.6 Return Book flowchart

![Figure 3.4: Return Book flowchart](../diagrams/fig-3-6-return-book-flow.png)

**Figure 3.4: Return Book flowchart.** Source:
`report/diagrams/fig-3-6-return-book-flow.mmd`.

**Steps.** The librarian chooses an active loan. The server checks login and
UUID. PostgreSQL locks the loan. It rejects missing or already returned loans.
It reads `due_date`. It sets `return_date = current_date`. It calculates `D =
max(0, current_date - due_date)`. It calculates `fine_amount = D * 5`. It
increases `available_copies`. It revalidates related pages. The app shows the
fine if `fine_amount > 0`; otherwise it says no fine. A failed request leaves
no partial changes.

## 3.7 Issue and return sequence

![Figure 3.5: Issue and return sequence diagram](../diagrams/fig-3-7-issue-return-sequence.png)

**Figure 3.5: Issue and return sequence diagram.** Source:
`report/diagrams/fig-3-7-issue-return-sequence.mmd`.

## 3.8 Data flow diagram level 0

![Figure 3.6: DFD level 0](../diagrams/fig-3-3-dfd-level-0.png)

**Figure 3.6: DFD level 0.** Source:
`report/diagrams/fig-3-3-dfd-level-0.mmd`.

At level 0, the **Librarian** sends login, book, member, issue, return, search,
and view requests to **BookNest**. BookNest reads and updates stored data. It
returns dashboard, catalogue, member, loan, overdue, success, error, and fine
information. The external entity does not access PostgreSQL directly in normal
app use.

## 3.9 Data flow diagram level 1

![Figure 3.7: DFD level 1](../diagrams/fig-3-4-dfd-level-1.png)

**Figure 3.7: DFD level 1.** Source:
`report/diagrams/fig-3-4-dfd-level-1.mmd`.

Level 1 breaks BookNest into:

1. **Sign in and sign out.** Receives credentials or logout request. Uses
   Supabase Auth session. Returns dashboard or login result.
2. **Manage books.** Receives book data, edit data, delete request, search term.
   Reads/writes `books`. Rejects duplicate ISBN, invalid values, copy conflicts,
   or history delete. Returns book list and messages.
3. **Manage members.** Receives member data, edit data, delete request, search
   term. Reads/writes `members`. Rejects duplicate member code, invalid values,
   or history delete. Returns directory and messages.
4. **Issue book.** Receives `book_id` and `member_id`. Reads `books`, `members`,
   `issues`. Checks rules. Writes `issues`. Updates `books.available_copies`.
   Returns new loan, due date, or error.
5. **Return book.** Receives `issue_id`. Reads `issues`. Checks active status.
   Updates `issues.return_date`, `issues.fine_amount`. Updates
   `books.available_copies`. Returns fine or error.
6. **Dashboard, active, overdue, health.** Reads `books`, `members`, `issues`.
   Returns counts, recent loans, overdue items, category totals, warnings.

Data stores are `books`, `members`, `issues`, and Supabase Auth. There is no
`fines`, `loans`, `authors`, `returns`, `reports`, or `reservations` table.

## 3.10 Module diagram

![Figure 3.8: BookNest module diagram](../diagrams/fig-3-8-module-diagram.png)

**Figure 3.8: BookNest module diagram.** Source:
`report/diagrams/fig-3-8-module-diagram.mmd`.

## 3.11 Security design

### Login and session

`/login` asks for librarian email and password. The `login` Server Action trims
and lowercases email, checks required fields and app password length, and calls
`supabase.auth.signInWithPassword`. Supabase verifies credentials. `@supabase/ssr`
writes session cookies. Passwords are not stored in BookNest tables. Public
sign-up should be disabled. The librarian account should already exist and be
confirmed. `logout` calls `supabase.auth.signOut`. Supabase Auth itself holds
the actual authentication records; they are not shown as project tables.

### Route protection

`proxy.ts` refreshes session cookies. If no user is present, protected requests
redirect to `/login`. A signed-in user opening `/login` redirects to
`/dashboard`. Signed-in users are required again in `getCurrentUser`, protected
layout, data reads, and server actions. Flash query parameters only control
messages; they do not grant authorization. `proxy.ts` matching excludes static
assets, not all security checks.

### Database protection

RLS is enabled on `books`, `members`, `issues`. Policy names are `Authenticated
users manage books`, `Authenticated users manage members`, and `Authenticated
users manage issues`. Each policy allows `FOR ALL` for `authenticated`; no
`anon` policy exists. `issue_book` and `return_book` are `security invoker`, not
`security definer`. Execution is revoked from `public`, granted to
`authenticated`, and each function checks `auth.uid()`. Table grants are given
to `authenticated`; no service-role key is used. Because policy checks are
`true`, any signed-in librarian can access all library data; there is no
per-member or per-role separation.

### Data integrity and safe operation

Server actions validate input before sending it. PostgreSQL checks non-blank
values, uniqueness, copy counts, due dates, return ordering, non-negative fine,
and references. Business-critical changes use SQL functions, not multi-step UI
writes. Secrets stay in `.env.local` or Vercel environment variables. Only
public Supabase URL and anon/publishable key reach the browser. `.env`,
`.env.local`, service-role keys, database passwords, member private data in test
records, and generated logs containing secrets must not be committed.

## 3.12 UI design

### Layout

Signed-out `/login` shows a calm library message and form. Authenticated pages
use `AppShell`: responsive sidebar, sticky header, main content, skip link, and
mobile menu. Navigation contains Dashboard, Books, Members, Issue/Return, and
Overdue. Overdue has a count badge. Header quick actions are Issue Book, Return
Book, Add Book, Add Member. Page titles match current route. Signed-in email is
shown. The logo name is BookNest. Layout uses CSS grid, flexible panels, cards,
responsive tables rendered as lists where appropriate, wrapping, and full-width
mobile forms.

### Visual style

The app uses Tailwind CSS 4 tokens. Body uses Inter. Headings use Sora. Colour
tokens include canvas `#f4f4f6`, surface `#fafafa`, ink `#0a0a0a`, muted
`#6b6b73`, accent `#5850af`, accent-strong `#45408f`, accent-soft `#ecebfa`,
warning `#92400e`, success `#0f766e`, danger `#b42318`, and related soft
backgrounds. Cards use rounded corners and restrained shadows. Icons come from
`lucide-react`. Accent is used sparingly. Printed diagrams in this report use
plain black or dark gray lines on white.

### Forms and feedback

Forms have visible labels, placeholders, hints, field errors, required markers
where appropriate, disabled pending states, and clear server errors. Book form
fields are title, authors, ISBN, category, total copies. Member fields are name,
member code, phone, email. Issue form has Book and Member selects. Return rows
have return action. Success notices appear after create/update/delete/issue/
return. Empty, skeleton, and error states are present. Focus is visible. Reduced
motion preferences are respected. Icons are decorative when text labels exist;
otherwise they have accessible names. Mobile navigation has an accessible close
button. Currency uses `৳`. Dates use `DD MMM YYYY`.

---

# Chapter 4. Implementation

## 4.1 Tools and versions

Versions below are read from `package.json` and the installed packages in this
repository. Requirements in `package.json` sometimes use a range; installed
versions are shown separately.

| Tool | Required version in repository | Installed version checked | Purpose |
| --- | --- | --- | --- |
| Node.js | Not pinned in `package.json`; Next.js requirements must be met. | `v24.19.0` | Runtime and npm scripts. |
| npm | Not pinned. | `11.17.0` | Dependency installation and scripts. |
| Next.js | `16.5.0` | `16.5.0` | App Router, Server Components, Server Actions, Vercel deployment. |
| React | `19.3.1` | `19.3.1` | Components. |
| React DOM | `19.3.1` | `19.3.1` | Browser rendering. |
| TypeScript | `^5` | `5.9.3` | Static types. Target ES2017; strict mode. |
| Tailwind CSS | `4.3.3` | `4.3.3` | Styling. |
| `@tailwindcss/turbopack` | `4.3.3` | `4.3.3` | Tailwind integration. |
| `@supabase/supabase-js` | `^2.120.0` | `2.120.0` | Supabase API and RPC. |
| `@supabase/ssr` | `^0.12.7` | `0.12.7` | Cookie-aware SSR Supabase clients. |
| `lucide-react` | `^1.88.0` | `1.88.0` | Icons. |
| ESLint | `^10` | `10.16.0` | Linting. |
| `eslint-config-next` | `16.5.0` | `16.5.0` | Next.js ESLint rules. |
| Supabase PostgreSQL | Managed service | Not checked live | Persistent database. |
| Supabase Auth | Managed service | Not checked live | Librarian authentication. |
| Vercel | Free tier named in repo docs | Not checked live | Hosting. |
| PostgreSQL `pgcrypto` | Extension in migration | Not checked live | `gen_random_uuid()`. |

Table 4.1: Tools and versions.

**Build commands.**

```bash
npm install
npm run dev
npm run lint
npx tsc --noEmit
npm run build
npm run start
```

There is no `npm test` script. `npx tsc --noEmit` is a separate typecheck;
`npm run build` also runs generated Next.js type checking.

## 4.2 Folder structure

```txt
app/
  layout.tsx                  root HTML, Inter + Sora, metadata
  page.tsx                    redirect to dashboard
  login/                      public login page + client form
  (app)/
    layout.tsx                protected app shell + overdue count
    dashboard/page.tsx        overview
    books/page.tsx            list + search + flash
    books/new/page.tsx        add book
    books/[id]/edit/page.tsx  edit book
    members/page.tsx          list + search + flash
    members/new/page.tsx      add member
    members/[id]/edit/page.tsx edit member
    issues/page.tsx           issue + return + counts
    overdue/page.tsx          overdue list + summary + return
    error.tsx                 recovery
components/
  layout/                     app shell, sidebar, header, logout
  dashboard/                  cards, actions, health, attention, recent loans
  books/                      list, form, search, delete
  members/                    list, form, search, delete
  issues/                     issue form, active list, return
  overdue/                    summary + skeleton
  ui/                         button, card, badge, field, notice, empty, skeleton
lib/
  actions/                    auth, books, members, issues server actions
  data/                       auth, books, members, issues, dashboard reads
  supabase/                   browser, server, proxy clients + config
  format.ts                   date + money + shared formatting
  validation.ts               UUID + email checks
  issue-status.ts             due-status labels
  types.ts                    shared types
supabase/
  migrations/001_schema.sql   schema + RLS + RPC
  migrations/002_book_copies.sql copy-count trigger
  seed.sql                    optional destructive sample reset + sample data
proxy.ts                      session refresh + route checks
docs/                         requirements, database, architecture, setup, tests
report/                       this printable report
```

Table 4.2: Folder structure.

Path alias `@/*` points to repository root. Next.js route group `(app)` protects
pages without appearing in URLs. `app/(app)/dashboard` is served at `/dashboard`.
`app/(app)/issues` is served at `/issues`; query `mode=issue` or `mode=return`
selects a tab. `app/(app)/books/[id]/edit` uses a UUID checked by `isUuid`.
Validation of form fields happens in server actions; database checks still apply.

## 4.3 Module implementation

### Main modules

| Module | Main files | What it does |
| --- | --- | --- |
| Login | `app/login/*`, `lib/actions/auth.ts`, `lib/data/auth.ts`, `proxy.ts` | Email/password login, app password checks, Supabase session, logout, protected routes, current-user checks. |
| Dashboard | `app/(app)/dashboard/page.tsx`, `components/dashboard/*`, `lib/data/dashboard.ts` | Total copies, issued count, overdue count, members, recent loans, overdue items, collection health, quick actions, first-run panel. |
| Books | `app/(app)/books/*`, `components/books/*`, `lib/actions/books.ts`, `lib/data/books.ts` | Search; add; edit; delete guard; title, authors, ISBN, category, copies; available counts; total-copy adjustment. |
| Members | `app/(app)/members/*`, `components/members/*`, `lib/actions/members.ts`, `lib/data/members.ts` | Search; add; edit; delete guard; member code; name; email; phone; unique code. |
| Issue/Return | `app/(app)/issues/page.tsx`, `components/issues/*`, `lib/actions/issues.ts`, `lib/data/issues.ts` | Available-book and eligible-member pickers; issue; active loans; return; current fine; success/error; revalidation. |
| Overdue | `app/(app)/overdue/page.tsx`, `components/overdue/*`, `lib/data/issues.ts`, `components/issues/issue-list.tsx` | Overdue active loans; days late; current fine; affected members; total fine; oldest loan; inline return; all-clear. |
| Shared UI | `components/ui/*`, `lib/format.ts`, `lib/types.ts` | Buttons, cards, badges, forms, notices, empty/loading states, dates, money. |
| Database | `supabase/migrations/*.sql`, `supabase/seed.sql` | Schema, constraints, indexes, RLS, functions, trigger, sample data. |

Table 4.3: Main modules.

### Books

`getBooks(query)` selects all book columns and sorts by title. Search uses
case-insensitive partial matching on title, author, ISBN, category. Input search
text is trimmed, capped at 100 characters, commas, parentheses, and percent
signs are replaced with spaces, and repeated spaces are collapsed. `createBook` inserts `available_copies = total_copies`.
`updateBook` changes title, authors, ISBN, category, total copies. It does not
directly set `available_copies`. The `002` trigger keeps it synchronized.
`deleteBook` maps PostgreSQL foreign-key error `23503` to loan-history error.
Duplicate PostgreSQL error `23505` maps to duplicate ISBN error.

Book server validation checks title and category, comma-separated authors, valid
ISBN-10 or ISBN-13, unique conflicts returned by PostgreSQL, total-copy range,
and total-cannot-go-below-active-loans error. Multiple authors are normalized:
trim names, collapse spaces, remove blank names, rejoin with comma and space,
maximum 10 names, maximum 100 characters per name. Book form itself sets field
maximum lengths. ISBN spaces, hyphens, and letters are normalized before the
server checks format.

### Members

`getMembers(query)` sorts by name and searches name, member code, email, phone.
`createMember` and `updateMember` normalize member code to uppercase, trim,
collapse spaces, lowercase email, trim phone, and keep phone display format.
Member code must match `[A-Z0-9-]{2,20}` after uppercase. Name, email, phone,
required fields, length checks, phone shape, and valid email are checked.
Duplicate PostgreSQL `23505` maps to member-code conflict. Foreign-key `23503`
maps to loan-history delete error. `deleteMember` can delete only a member with
no `issues` rows.

### Issue Book

`IssueForm` lists only `books.available_copies > 0`. It shows book title,
author, available count, member name, member code, and active loans `x/3`. Full
members are disabled. The server action checks `getCurrentUser`, validates
`book_id` and `member_id` UUIDs, calls RPC `issue_book`, maps no-copy, max-loan,
book-not-found, member-not-found, session, and general errors, revalidates
`/issues`, `/dashboard`, `/books`, `/members`, and redirects with `issued=1` and
`due`. Success says 14 days and shows formatted due date when available.

### Return Book

`IssueList` renders active loans sorted by due date. It shows book title,
authors, ISBN, member name, member code, issue date, due date, status, current
fine. `getDueStatus` returns overdue, due today, due in N days. `returnBook`
checks current user, validates `issue_id`, calls RPC `return_book`, maps
already-returned, missing loan, session, and general errors, revalidates
`/issues`, `/dashboard`, `/overdue`, `/books`, `/members`, and redirects back
to Issue/Return or Overdue. Redirect `return_to` is allowlisted. Success says
fine collected if `fine_amount > 0`; otherwise says no fine. `formatMoney`
uses `৳` and two decimal places. `formatDate` outputs `DD MMM YYYY`.

### Overdue

`getOverdueDesk` reads active loans with `due_date < current_date`, ordered by
`due_date`. `current_fine = max(0, -days_until_due) * 5`. `totalFine` sums
current fines. `affectedMembers` counts unique member IDs. `oldestDaysLate`
finds maximum days late. `getOverdueCount` supplies sidebar badge. Overdue
return uses same `return_book`; no separate payment operation exists.

### Shared request date

`getRequestDate()` awaits Next.js `io()` and returns today's UTC date in
`YYYY-MM-DD`. `toActiveIssue` calculates whole UTC days. PostgreSQL uses
`current_date`. Project documentation says deployment timezone is treated as
UTC for "today"; a library needing local-calendar dates must change this
carefully in both PostgreSQL and app code.

## 4.4 `issue_book` database function in plain language

`issue_book` receives a book UUID and member UUID. It first checks that a
Supabase Auth user is signed in. It finds and locks the book row so another
request cannot change copy count at the same time. It finds and locks the
member row so two requests cannot both pass the active-loan check. If either
record is missing it stops. It counts that member's loans where `return_date`
is null. If the member already has 3 it stops. If no copy is available it stops.
It inserts one `issues` row. `issue_date` is today. `due_date` is today plus 14
days. `return_date` remains null. `fine_amount` starts at 0. It subtracts one
from `books.available_copies`. If any check fails, PostgreSQL rolls back the
whole transaction; no loan is created and no copy count changes. It returns the
new loan row.

## 4.5 `return_book` database function in plain language

`return_book` receives a loan UUID. It checks login. It finds and locks that
loan. If it does not exist it stops. If `return_date` is already set it stops,
which prevents returning twice or restoring two copies. It calculates full
calendar days after `due_date`, not before it. `D = max(0, current_date -
due_date)`. It calculates `fine_amount = D * 5`. It sets `return_date` to
today. It adds one to the book's `available_copies`. All checks and writes are
in one transaction. It returns the updated loan. Payment of the fine is not
implemented.

## 4.6 Copy-count trigger in plain language

Migration `002` adds `sync_available_copies`. When `total_copies` is updated,
the trigger calculates copies currently on loan: `old.total_copies -
old.available_copies`. If `new.total_copies` is lower than that number it
rejects the update. If total changed, it sets `available_copies =
new.total_copies - active_copies`. It does not change availability when some
other column is updated. This preserves active loans while adjusting spare
copies. A total of 3 with 1 active loan leaves 2 available; reducing total
from 3 to 1 with 1 active loan is allowed, but reducing it to 0 is not.

## 4.7 Short code and SQL excerpts

### Server action calls `issue_book`

From `lib/actions/issues.ts`. It does not update `available_copies` in
JavaScript; PostgreSQL performs both writes atomically.

```ts
const { data, error } = await supabase.rpc("issue_book", {
  p_book_id: bookId,
  p_member_id: memberId,
});

if (error) {
  return issueError(error);
}
```

**Explanation.** `bookId` and `member_id`-style UUID checks happen before this
call in server code. `supabase.rpc` calls a PostgreSQL function. `issueError`
converts known database messages into field or form errors. Success revalidation
happens after a successful RPC response.

### Server action calls `return_book`

```ts
const { data, error } = await supabase.rpc("return_book", {
  p_issue_id: issueId,
});

if (error) {
  return returnError(error.message);
}

const issue = (Array.isArray(data) ? data[0] : data) as IssueRow | null;
const fine = Number(issue?.fine_amount ?? 0);
```

**Explanation.** `issueId` was checked with `isUuid`. The final `fine_amount`
comes from PostgreSQL. The app shows `formatMoney(fine)` only when `fine > 0`.

### SQL return calculation

From `supabase/migrations/001_schema.sql`, shortened only by removing unrelated
lines. `greatest(0, ...)` prevents negative fines.

```sql
v_fine := greatest(0, current_date - v_issue.due_date) * 5;

update public.issues
   set return_date = current_date,
       fine_amount = v_fine
 where id = p_issue_id
returning * into v_issue;

update public.books
   set available_copies = available_copies + 1
 where id = v_issue.book_id;
```

**Explanation.** `v_fine` is `numeric`. `current_date - due_date` is a number
of calendar days in PostgreSQL. `returning * into v_issue` returns updated
loan. The second update restores one copy. Both updates are in the same
function transaction.

### SQL issue checks and insert

```sql
if v_active_loans >= 3 then
  raise exception 'This member already has 3 active loans.'
    using errcode = 'P0001';
end if;

if v_book.available_copies <= 0 then
  raise exception 'No copies available for this book.'
    using errcode = 'P0001';
end if;

insert into public.issues (book_id, member_id, issue_date, due_date)
values (p_book_id, p_member_id, current_date, current_date + 14)
returning * into v_issue;
```

**Explanation.** `v_book` was loaded with `FOR UPDATE`. `v_active_loans` was
counted for loans where `return_date is null`. `due_date` is exactly 14 days
after `issue_date`. The copy decrement follows inside the same transaction.

### Book create insert

```ts
await supabase.from("books").insert({
  title: values.title,
  author: values.author,
  isbn: values.isbn,
  category: values.category,
  total_copies: values.totalCopies,
  available_copies: values.totalCopies,
});
```

**Explanation.** On creation, available copies equal total copies. No `id` is
sent; PostgreSQL generates it. No `created_at` is sent; PostgreSQL applies its
default.

## 4.8 Screenshots

The following screenshots are required. All nine real PNG files listed are
present under `report/screenshots/` and are embedded. Existing screenshots must
still be checked for private data, accuracy, and readability. A local OCR scan
found sample contact details but no key-like secret; it did not replace careful
visual review. That scan also suggests `return-book-with-fine.png` currently
shows a `Book returned on time. No fine.` message rather than a `Fine collected`
message; `[TODO: replace return-book-with-fine.png with an actual late-return
fine screenshot.]` Full checklist is in `report/screenshots/NEEDED.md`.

![Figure 4.1: Login screenshot](../screenshots/login.png)

**Figure 4.1: Login screenshot.** Filename `report/screenshots/login.png`.

![Figure 4.2: Dashboard screenshot](../screenshots/dashboard.png)

**Figure 4.2: Dashboard screenshot.** Filename `report/screenshots/dashboard.png`.

![Figure 4.3: Books list screenshot](../screenshots/books-list.png)

**Figure 4.3: Books list screenshot.** Filename `report/screenshots/books-list.png`.

![Figure 4.4: Add book screenshot](../screenshots/add-book.png)

**Figure 4.4: Add book screenshot.** Filename `report/screenshots/add-book.png`.

![Figure 4.5: Members screenshot](../screenshots/members.png)

**Figure 4.5: Members screenshot.** Filename `report/screenshots/members.png`.

![Figure 4.6: Issue book screenshot](../screenshots/issue-book.png)

**Figure 4.6: Issue book screenshot.** Filename `report/screenshots/issue-book.png`.

![Figure 4.7: Return book with fine screenshot](../screenshots/return-book-with-fine.png)

**Figure 4.7: Return book with fine screenshot.** Filename
`report/screenshots/return-book-with-fine.png`.

![Figure 4.8: Overdue list screenshot](../screenshots/overdue-list.png)

**Figure 4.8: Overdue list screenshot.** Filename
`report/screenshots/overdue-list.png`.

![Figure 4.9: Mobile view screenshot](../screenshots/mobile-view.png)

**Figure 4.9: Mobile view screenshot.** Filename
`report/screenshots/mobile-view.png`.

Do not insert fabricated screenshots. Use test or sample data only after checking
that no real member details or secrets appear. Crop status bars and browser
passwords. Use simple captions. Render the document again after adding files.

## 4.9 Deployment on Supabase and Vercel

### Supabase database setup

1. Create a Supabase project. Wait until it is ready.
2. Open **SQL Editor → New query**.
3. Paste full `supabase/migrations/001_schema.sql`; run it. On a fresh project
   only. Confirm `books`, `members`, `issues`, constraints, indexes, RLS,
   `issue_book`, `return_book` are created.
4. Open a new query; paste `supabase/migrations/002_book_copies.sql`; run it.
   On an existing project where `001` already ran, run only `002`, if not already
   applied. `002` is safe to re-run. Do not re-run `001` on existing tables.
5. Optional test/demo only: run `supabase/seed.sql`. It `truncate`s and replaces
   `issues`, `members`, `books`. Never run it on real/live data unless intended
   to erase it. It inserts documented sample records; no secrets.
6. Find project URL and public key in **Project Settings → API**. Supabase names
   public key `anon public` or `publishable`. Use one key variable.
7. **Authentication → Users → Add user → Create new user.** Create confirmed
   librarian account. Store credentials safely; do not print them in report.
8. **Authentication → Providers → Email.** Disable public sign-up or "Allow new
   users to sign up"; save.

### Local environment

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co

# Older Supabase dashboard name:
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-public-key

# OR newer name, instead of anon key:
# NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-public-key
```

Project URL is base `https://....supabase.co`, not `/rest/v1`. Never add
`SUPABASE_SERVICE_ROLE_KEY`. No XAMPP, MySQL, SQLite, PHP, or local database is
required.

### Vercel

1. Push repository to Git hosting; import it in Vercel; choose Next.js; use
   default build output and build commands.
2. Add `NEXT_PUBLIC_SUPABASE_URL`.
3. Add `NEXT_PUBLIC_SUPABASE_ANON_KEY` or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`,
   not both, in **Project → Settings → Environment Variables**. Add to required
   Production/Preview/Development environments. No secrets in repository.
4. Confirm Supabase `001`, then `002`, applied to production database.
5. Deploy; redeploy after environment changes when needed.
6. Open production `/login`; sign in; check Dashboard, Books, Members,
   Issue/Return, Overdue; test a disposable record in a test project; verify
   signed-out `/dashboard` redirects to `/login`. Since production site is live,
   verify which Supabase project it uses and avoid test writes on real data.

### Source control

Conventional commits are used in repository history (`feat:`, `fix:`, `docs:`,
`chore:`). This report adds documentation commits only. Do not push report
commits unless separately requested. `.env.local`, secrets, Vercel environment
values, Supabase keys, private member data, and generated logs containing secrets
must not be committed.

---

# Chapter 5. Testing

## 5.1 Testing approach

This chapter reports checks that were actually run or recorded in the repository.
It does not convert an unperformed scenario into a pass. `docs/test-cases.md`
contains 51 scenario-level cases. Four cases are marked `Pass` in that file;
47 are marked `Not run`. No case is marked `Fail`. The passing recorded cases
are:

| ID | Scenario | Status |
| --- | --- | --- |
| TC-03 | Unauthenticated access | Pass, recorded in repository. |
| TC-22 | RLS blocks anonymous reads | Pass, recorded in repository. |
| TC-23 | RLS blocks anonymous RPC | Pass, recorded in repository. |
| TC-28 | Build and lint | Pass, recorded in repository and independently re-run for this report. |

Table 5.1: Recorded scenario test summary.

### Tests run for this report

The following checks were run in this repository after the app changes that
preceded this report. This report itself does not change app code.

```bash
npm run lint
npx tsc --noEmit
npm run build
npx eslint app components lib proxy.ts
git diff --check
```

Results:

| Check | Result | Details |
| --- | --- | --- |
| `npm run lint` | Pass, no errors. | Exit successfully. It reports warnings in generated `.opencode` Impeccable scripts; no project error is reported. |
| `npx tsc --noEmit` | Pass. | No TypeScript errors. |
| `npx eslint app components lib proxy.ts` | Pass. | Project app/component/library/proxy lint check, excluding generated `.opencode` files. |
| `npm run build` | Pass. | Next.js production build; generated pages listed. |
| `git diff --check` | Pass. | No whitespace error output. |

Table 5.2: Checks run for this report.

The production build generated `/`, `/login`, `/dashboard`, `/books`,
`/books/new`, `/books/[id]/edit`, `/members`, `/members/new`,
`/members/[id]/edit`, `/issues`, `/overdue`, and not-found routes. Many app
pages are Partial Prerender routes; login and `/` are static in build output.
Build output does not prove authenticated Supabase data is correct.

### Source review

Before writing this report, source files checked include `CLAUDE.md`,
`README.md`, all repository `docs/*.md`, `supabase/migrations/001_schema.sql`,
`supabase/migrations/002_book_copies.sql`, `supabase/seed.sql`, app pages,
server actions, `proxy.ts`, `lib/data/`, `lib/actions/`, `lib/supabase/`,
components, `package.json`, and `tsconfig.json`. Live Supabase data, secrets,
Vercel environment values, `.env`, `.env.local`, and production logs were not
read. No test result was invented.

## 5.2 Automated checks available in repository

There is no `npm test`, Jest, Vitest, Playwright, or Cypress test suite in
`package.json`. Available automated checks are:

- `npm run lint`: ESLint.
- `npx tsc --noEmit`: TypeScript typecheck.
- `npm run build`: Next.js production build and type checking.
- `git diff --check`: whitespace check, not app testing.
- SQL review of `supabase/migrations/001_schema.sql` and `002_book_copies.sql`.
- `docs/test-cases.md`: manual and database scenario checklist.

Conditional verification can be added later, but it was not claimed here.

## 5.3 Scenario test cases

`docs/test-cases.md` includes the detailed steps and expected results. Status
values are `Not run`, `Pass`, `Fail`, `Blocked`. Summaries below group actual
checklist coverage; they do not mark unrun tests as passed.

| Area | Cases in checklist | What remains to verify |
| --- | --- | --- |
| Authentication | TC-01, TC-02, TC-03, TC-04, plus logout scenario in project docs | Valid login; wrong password; unauthenticated; already signed in; logout. TC-03 recorded pass. Others not run in checklist unless separately recorded. |
| Dashboard | TC-05, TC-06, TC-26, TC-50, TC-51 | Seeded counts; empty state; loading; populated overview; first run. Not run unless separately recorded. |
| Issue Book database rules | TC-07, TC-08, TC-09, TC-10, TC-14, TC-15 | 14-day due date; copy decrement; no copies; max 3; invalid book; invalid member. Not run in `docs/test-cases.md`. |
| Return Book database rules | TC-11, TC-12, TC-13 | On time; late `n * 5`; double return. Not run in checklist. |
| Constraints and deletion | TC-16, TC-17, TC-18, TC-19, TC-20 | Duplicate ISBN; duplicate member code; copy constraint; delete book/member with history. Not run in checklist. |
| Copy counts | TC-32, TC-33 plus migration 002 review | Total-copy increase; total-copy cannot go below active. Not run in checklist. |
| Overdue | TC-21, TC-24, TC-48, TC-49 | Overdue count; date/money; list; summary; inline return; boundary due today vs past due. Not run in checklist. |
| Security | TC-22, TC-23, TC-27, TC-28 | Anonymous reads; anonymous RPC; keyboard/focus; build/lint. TC-22, TC-23, TC-28 recorded pass. Accessibility not claimed complete. |
| Books module | TC-29 to TC-37 | List/search; add; duplicate; edit; copy adjustment; lower total; delete; multiple authors; author limit. Not run in checklist. |
| Members module | TC-38 to TC-42 | List/search; add; duplicate; edit; delete. Not run in checklist. |
| Issue/Return UI | TC-43 to TC-47 | Tabs; issue; guards; return; empty. Not run in checklist. |

Table 5.3: Scenario coverage without inventing results.

## 5.4 Conditional verification checklist for live testing

Run these tests in a disposable Supabase test project or on test data before
production use. Do not run `supabase/seed.sql` on real data; it truncates all
three tables. Do not test deletion or return operations on real loans.

1. **Catalogue.** Add book; search title, author, ISBN, category; edit title;
   check ISBN uniqueness; add two comma-separated authors; adjust total copies;
   confirm available count; test lower-than-active rejection; delete unused
   book; test history delete rejection.
2. **Members.** Add member; search name/code/email/phone; edit; test member-code
   uniqueness; delete unused member; test history delete rejection.
3. **Issue.** Choose available book and eligible member; confirm `available_copies`
   decreases; confirm `due_date = issue_date + 14`; confirm 14-day message; test
   zero available; test 3 active loans; test invalid member; test invalid book;
   test concurrent issue for last copy if possible.
4. **Return.** Return on time; confirm no fine; return one day late; confirm
   5 Tk; return N days late; confirm N x 5 Tk; confirm copy restored; test
   double return; test returning inactive/missing loan.
5. **Overdue.** Create loans with `due_date < today`, `due_date = today`, and
   `due_date > today`; verify only past-due active loans show; verify exclusion
   of returned loans; verify days late; verify `n * 5`; verify totals and
   affected members; verify oldest first; test inline return.
6. **Security.** Signed-out `/dashboard`, `/books`, `/members`, `/issues`,
   `/overdue` redirect to `/login`. Anonymous `books`, `members`, `issues`
   reads are blocked. Anonymous `issue_book` / `return_book` calls are blocked.
   No service-role key in repo. Public sign-up disabled. Authenticated librarian
   can read/write. No secret in screenshots or output.
7. **UI and printing.** Check login, dashboard, books list, add book, members,
   issue book, return with fine, overdue, mobile at 360 px. Check keyboard
   focus, labels, error/success/empty/loading states. Check printable report
   margins, fonts, tables, figures, captions, screenshots.
8. **Deployment.** Confirm Vercel env points at intended Supabase project;
   confirm `001`, then `002`, applied; confirm `002` if existing; redeploy;
   check production login; run test data only; confirm no real records were
   overwritten.

## 5.5 Known test limitations

- `docs/test-cases.md` has 51 scenarios; only four are marked `Pass`.
- Build, lint, typecheck, and source review do not prove authenticated CRUD,
  database transaction behavior, RLS in all roles, live Supabase schema,
  production Vercel environment, current fine values, or real data correctness.
- Site deployment was stated by the project owner, but no production URL,
  credentials, screenshots, live logs, or live test evidence are in repo.
- `[TODO: add actual Pass/Fail/Blocked results after live testing.]`
- `[TODO: add tester name, test date, test data setup, screenshots.]`
- `[TODO: confirm production migration 002.]`
- `[TODO: confirm screenshot placeholders have been replaced.]`
- `[TODO: confirm full accessibility and responsive checks.]`

---

# Chapter 6. Conclusion and future work

## 6.1 Conclusion

BookNest implements the planned small-library workflow. A librarian can sign in,
view live dashboard counts, manage book titles with one or more authors, track
copy counts, manage members, issue available copies, return active loans, view
overdue loans, and read calculated late fines. Book and member records can be
created, read, updated, and deleted when no loan history blocks deletion.
Search supports book and member discovery. Empty, loading, error, and success
states are present. The interface is responsive.

The database uses Supabase PostgreSQL. `books`, `members`, and `issues` hold
all project loan data. `issues` links one book to one member. Unique ISBN and
member code, non-blank checks, copy-count checks, foreign keys, due-date checks,
non-negative fine checks, RLS, and transaction functions protect data.
`issue_book` enforces login, available copies, maximum 3 active loans, a
14-day `due_date`, one-copy decrement, and atomic insertion. `return_book`
enforces login, active status, return date, `fine_amount = max(0, days_late) *
5`, copy restoration, and atomic update. `sync_available_copies` keeps available
copy count correct when `total_copies` changes. No raw multi-step UI update is
used for issue or return.

The app uses Next.js App Router, React, TypeScript, Tailwind CSS, Supabase Auth,
Supabase PostgreSQL, Vercel, and `lucide-react`. Server Components read data.
Server Actions validate and mutate. `proxy.ts` protects routes and refreshes
session. Only public Supabase environment variables are used. No service-role
key or secret is committed.

Documentation includes requirements, architecture, database, setup, test cases,
project report, printable report chapters, diagrams, screenshot checklist,
CRUD guide, and deployment steps. Build verification recorded for the app
includes ESLint, TypeScript, Next.js production build, unauthenticated checks,
and anonymous RLS checks. This report runs those checks again and does not
claim results for unrun authenticated tests.

## 6.2 Remaining limitations

- No member login or member self-service.
- No public sign-up for librarians in app; Supabase public sign-up should be
  disabled.
- One librarian role; all authenticated users can access all library data.
- No multi-branch support.
- No reservations, waitlists, renewals, loan extensions, or automatic
  reminders.
- No payment collection; `fine_amount` records calculated fine, not payment.
- No barcode scanning, QR scanning, RFID, or physical inventory automation.
- No app report export in CSV, PDF, or DOCX; this is a separate printable
  project report, not an app feature.
- No individual physical-copy tracking; total and available copy counts are
  numeric, not one row per physical copy.
- No separate authors table; authors are a comma-separated display string.
- No pagination for very large catalogues.
- No automated app test suite beyond lint, typecheck, build, source checks,
  and scenario checklist.
- No proof inside repo that production Supabase has migration `002` applied.
- No verified current Vercel production URL, screenshots, member details,
  institutional rules, test results, or current external pricing.
- No verified replacement for university backup, acceptance testing, staff
  training, or operational support.

## 6.3 Realistic future work

1. **Verify production.** Confirm Vercel environment, Supabase project,
   migrations `001` and `002`, public-sign-up setting, librarian account,
   backup policy, and authenticated live tests on test data.
2. **Add report exports.** Let an authenticated librarian export books,
   members, active loans, overdue loans, returns, fines, and copy-count
   reports. Consider CSV first; generated PDF or DOCX can come later.
3. **Add automated tests.** Unit-test validation, fine calculation, due-date
   calculation, and status logic. Database tests can verify constraints,
   `issue_book`, `return_book`, `sync_available_copies`, concurrent issue,
   RLS, and error cases. Browser tests can verify login, book/member CRUD,
   issue/return, overdue, and mobile navigation.
4. **Add member accounts.** Members could view their own loans and due dates.
   This requires member authentication, member-specific RLS policies, privacy
   review, and permissions separate from librarian access.
5. **Add email reminders.** Send due-soon and overdue emails. This requires
   member consent, verified email, scheduling, retry logic, duplicate
   prevention, templates, and Supabase/Vercel-compatible email service.
6. **Add barcode scanning.** Scan ISBN or member code. Book identification by
   barcode may need a separate barcode field; ISBN and member code are not
   automatically barcode-scanned now. Consider camera access and manual
   fallback.
7. **Add reservations or renewals.** Reservations need a new `reservations`
   table and copy allocation rules. Renewals need due-date checks, fine
   handling, maximum renewals, member policy, and concurrency safety. Neither
   is currently implemented.
8. **Add payment tracking.** Record paid vs unpaid fines, payment date,
   receipt, payment method, and audit trail. Payment processing would need
   library policy, receipts, reconciliation, and privacy safeguards.
9. **Add physical-copy tracking.** Replace copy counts with one row per
   physical copy, location, condition, barcode, and loan linkage if needed.
10. **Add roles and permissions.** Separate librarian, administrator, member,
    reporting roles. Replace broad authenticated policies with per-role RLS.
11. **Add audit history.** Record who changed what and when. Current `issues`
    preserves loan history but not an edit audit log.
12. **Add backups and restore testing.** Confirm database backups, retention,
    point-in-time restore, export, and recovery testing.
13. **Add accessibility and i18n checks.** Manual keyboard testing, screen
    reader checks, contrast checks, print checks, and translation/localisation
    if required. Current app is English; date display is `DD MMM YYYY`; money
    uses `৳`.
14. **Add multi-branch operation.** Branch IDs, stock per branch, member
    policies, transfer workflows, and branch-specific reports.
15. **Add better scaling.** Pagination, server-side filtering, monitoring,
    query review, and cache review if the small-library scale grows.

---

# References

## Official technical documentation

Access date for the external official documentation checked for this report:
**2026-12-10**.

1. Next.js. *Next.js Documentation*. Next.js 16.5. https://nextjs.org/docs.
   Accessed 2026-12-10.
2. Next.js. *App Router*. https://nextjs.org/docs/app. Accessed 2026-12-10.
   The official root page was checked; project details are verified against
   local `node_modules` documentation and repository code, not against memory.
3. React. *React Documentation*. React 19.3.1 project dependency.
   https://react.dev. Reference for component model. No external page was used
   as evidence for a BookNest feature.
4. TypeScript. *TypeScript Documentation*. TypeScript 5.9.3 installed.
   https://www.typescriptlang.org/docs/. Reference for type checking.
5. Tailwind Labs. *Tailwind CSS Documentation*. Tailwind CSS 4.3.3 installed.
   https://tailwindcss.com/docs. Accessed 2026-12-10. The page reached was a
   Vite installation page; BookNest uses Next.js and `@tailwindcss/turbopack`.
   Project styling facts are checked against `app/globals.css`.
6. Supabase. *Supabase Documentation*. https://supabase.com/docs.
   Accessed 2026-12-10.
7. Supabase. *Database*. https://supabase.com/docs/guides/database/overview.
   Supabase PostgreSQL reference. No page-specific facts are claimed beyond
   checked repo SQL and this official documentation area.
8. Supabase. *Auth*. https://supabase.com/docs/guides/auth.
   Supabase Auth reference.
9. Supabase. *Row Level Security*.
   https://supabase.com/docs/guides/database/postgres/row-level-security.
   RLS reference. BookNest policy details are checked against
   `supabase/migrations/001_schema.sql`.
10. Supabase. *JavaScript Client Reference*.
    https://supabase.com/docs/reference/javascript/introduction.
    `@supabase/supabase-js` reference.
11. Supabase. *Server-Side Rendering*.
    https://supabase.com/docs/guides/auth/server-side.
    Cookie-aware SSR reference. BookNest uses `@supabase/ssr`.
12. Vercel. *Vercel Documentation*. https://vercel.com/docs.
    Accessed 2026-12-10.
13. Vercel. *Deploy Next.js*.
    https://vercel.com/docs/frameworks/full-stack/nextjs.
    Next.js on Vercel reference.
14. Vercel. *Environment Variables*.
    https://vercel.com/docs/deployments/environments.
    Vercel environment variable reference.
15. Vercel. *Deploy from Git*. https://vercel.com/docs/git.
    Git-based Vercel deployment reference.
16. PostgreSQL Global Development Group. *PostgreSQL Documentation*.
    PostgreSQL version matching Supabase is not verified.
    https://www.postgresql.org/docs/. Constraints, transactions, `FOR UPDATE`,
    triggers, `numeric`, `date`, `uuid`, and RLS concepts.
17. Lucide. *Lucide React*. `lucide-react` version 1.88.0 installed.
    https://lucide.dev/guide/packages/lucide-react. Icons are decorative where
    text labels exist.
18. Mermaid. *Mermaid Diagram Syntax*. https://mermaid.js.org/intro/.
    Diagrams in `report/diagrams/`. Rendered with `@mermaid-js/mermaid-cli`
    version 12.2.0 in this environment.
19. Pandoc. *Pandoc User's Guide*. https://pandoc.org/MANUAL.html.
    Optional printable output. Pandoc was checked and is **not installed** in
    this environment. Install command on Debian or Ubuntu:
    `sudo apt-get update && sudo apt-get install pandoc`. This report's DOCX
    was generated by the repository fallback builder instead.

## Repository sources

1. `CLAUDE.md`. BookNest project guide, business rules, folder conventions,
   checks, current status, security.
2. `README.md`. Project overview, features, setup, business rules, deployment.
3. `docs/requirements.md`. Requirements, actors, scope, use cases, test-related
   requirements.
4. `docs/database.md`. Schema, constraints, relationships, SQL functions,
   trigger, RLS, seed, deletion rules.
5. `docs/architecture.md`. Architecture, rendering, authentication, issue and
   return flows, modules, security, deployment.
6. `docs/setup.md`. Supabase and Vercel setup, migration, librarian account,
   verification, troubleshooting.
7. `docs/test-cases.md`. Test scenarios and actual recorded statuses.
8. `docs/database-crud-guide.md`. Simple CRUD notes in repository.
9. `docs/project-report.md`. Earlier generated project report; this formal
   report verifies claims against code and SQL.
10. `supabase/migrations/001_schema.sql`. Tables, checks, keys, indexes, SQL
    functions, grants, RLS.
11. `supabase/migrations/002_book_copies.sql`. Copy-count trigger.
12. `supabase/seed.sql`. Optional sample data; source of documented sample
    counts.
13. `app/`. Next.js pages, protected routes, login, dashboard, books, members,
    issue/return, overdue, errors.
14. `components/`. Layout, forms, lists, dashboard, issue, overdue, shared UI.
15. `lib/actions/`. Server actions for auth, books, members, issues.
16. `lib/data/`. Supabase reads, dashboard, issue helpers, auth.
17. `lib/supabase/`. Browser, server, proxy clients and environment checks.
18. `lib/format.ts`. `formatDate`, `formatMoney`.
19. `lib/issue-status.ts`. Due status labels.
20. `lib/types.ts`. Shared TypeScript types.
21. `lib/validation.ts`. UUID and email checks.
22. `proxy.ts`. Session refresh and optimistic route checks.
23. `package.json`. Dependency versions and scripts.
24. `package-lock.json`. Installed lockfile; installed versions checked with npm.
25. `next.config.ts`. Next.js cache components and Turbopack configuration.
26. `tsconfig.json`. TypeScript strict mode, aliases, JSX, targets.

## Standard report wording sources

The cover, declaration, acknowledgement, chapter structure, diagram numbering,
printing rules, and TODO handling follow the task instructions supplied for this
report. Institutional rules are marked `[TODO]` because no university formatting
rules were supplied.

## Figures and tables

Figures are numbered by chapter. Diagrams are generated from Mermaid source in
`report/diagrams/`. Screenshots are not generated; required real screenshots
are listed in `report/screenshots/NEEDED.md`. Tables are numbered by chapter.
Printed lists of figures and tables are generated by `report/build.sh`.

---

# Appendix

## Appendix A. Full schema SQL

This appendix reproduces `supabase/migrations/001_schema.sql` and
`supabase/migrations/002_book_copies.sql` for printing. It is reference output,
not a recommendation to re-run `001` on an existing project. On a fresh project,
run `001`, then `002`. On an existing project where `001` already ran, run only
`002`, if it has not already been applied. `002` is safe to re-run. Never print
or copy `.env`, `.env.local`, passwords, Supabase keys, Vercel environment
values, or service-role keys.

```sql
-- BookNest schema
-- Run this file once in a fresh Supabase project's SQL editor.
-- It creates the tables, constraints, indexes, RLS policies, and RPC functions.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text not null,
  isbn text not null unique,
  category text not null,
  total_copies integer not null default 1,
  available_copies integer not null,
  created_at timestamptz not null default now(),

  constraint books_title_not_blank check (length(btrim(title)) > 0),
  constraint books_author_not_blank check (length(btrim(author)) > 0),
  constraint books_isbn_not_blank check (length(btrim(isbn)) > 0),
  constraint books_category_not_blank check (length(btrim(category)) > 0),
  constraint books_total_copies_valid check (total_copies >= 0),
  constraint books_available_copies_valid
    check (available_copies >= 0 and available_copies <= total_copies)
);

create table public.members (
  id uuid primary key default gen_random_uuid(),
  member_code text not null unique,
  name text not null,
  email text not null,
  phone text not null,
  created_at timestamptz not null default now(),

  constraint members_code_not_blank check (length(btrim(member_code)) > 0),
  constraint members_name_not_blank check (length(btrim(name)) > 0),
  constraint members_email_shape check (position('@' in email) > 1),
  constraint members_phone_not_blank check (length(btrim(phone)) > 0)
);

create table public.issues (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books (id) on delete restrict,
  member_id uuid not null references public.members (id) on delete restrict,
  issue_date date not null default current_date,
  due_date date not null default (current_date + 14),
  return_date date,
  fine_amount numeric(10, 2) not null default 0,

  constraint issues_due_date_is_fourteen_days
    check (due_date = issue_date + 14),
  constraint issues_return_after_issue
    check (return_date is null or return_date >= issue_date),
  constraint issues_fine_not_negative check (fine_amount >= 0)
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------

create index issues_book_id_idx on public.issues (book_id);
create index issues_member_id_idx on public.issues (member_id);
create index issues_return_date_idx on public.issues (return_date);
create index issues_due_date_active_idx
  on public.issues (due_date)
  where return_date is null;

-- ---------------------------------------------------------------------------
-- Issue and return functions
-- Both are security invoker: RLS still applies to the signed-in librarian.
-- Each function is one transaction, so a failure changes nothing.
-- ---------------------------------------------------------------------------

create or replace function public.issue_book(
  p_book_id uuid,
  p_member_id uuid
)
returns public.issues
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_book public.books%rowtype;
  v_issue public.issues%rowtype;
  v_active_loans integer;
begin
  if auth.uid() is null then
    raise exception 'You must be signed in to issue a book.'
      using errcode = '28000';
  end if;

  -- Lock the book so concurrent issues cannot both take the last copy.
  select *
    into v_book
    from public.books
   where id = p_book_id
     for update;

  if not found then
    raise exception 'Book not found.' using errcode = 'P0002';
  end if;

  -- Lock the member so concurrent issues cannot both pass the 3-loan check.
  perform 1
     from public.members
    where id = p_member_id
      for update;

  if not found then
    raise exception 'Member not found.' using errcode = 'P0002';
  end if;

  select count(*)
    into v_active_loans
    from public.issues
   where member_id = p_member_id
     and return_date is null;

  if v_active_loans >= 3 then
    raise exception 'This member already has 3 active loans.'
      using errcode = 'P0001';
  end if;

  if v_book.available_copies <= 0 then
    raise exception 'No copies available for this book.'
      using errcode = 'P0001';
  end if;

  insert into public.issues (book_id, member_id, issue_date, due_date)
  values (p_book_id, p_member_id, current_date, current_date + 14)
  returning * into v_issue;

  update public.books
     set available_copies = available_copies - 1
   where id = p_book_id;

  return v_issue;
end;
$$;

create or replace function public.return_book(p_issue_id uuid)
returns public.issues
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_issue public.issues%rowtype;
  v_fine numeric(10, 2);
begin
  if auth.uid() is null then
    raise exception 'You must be signed in to return a book.'
      using errcode = '28000';
  end if;

  select *
    into v_issue
    from public.issues
   where id = p_issue_id
     for update;

  if not found then
    raise exception 'Loan not found.' using errcode = 'P0002';
  end if;

  if v_issue.return_date is not null then
    raise exception 'This book has already been returned.'
      using errcode = 'P0001';
  end if;

  -- 5 Tk for every full day after the due date. Due today means zero.
  v_fine := greatest(0, current_date - v_issue.due_date) * 5;

  update public.issues
     set return_date = current_date,
         fine_amount = v_fine
   where id = p_issue_id
  returning * into v_issue;

  update public.books
     set available_copies = available_copies + 1
   where id = v_issue.book_id;

  return v_issue;
end;
$$;

-- Only signed-in librarians may call the RPCs.
revoke all on function public.issue_book(uuid, uuid) from public;
revoke all on function public.return_book(uuid) from public;
grant execute on function public.issue_book(uuid, uuid) to authenticated;
grant execute on function public.return_book(uuid) to authenticated;

-- The RPCs run as the caller, so authenticated still needs table privileges.
-- Supabase grants these by default; the explicit grant keeps the intent clear.
grant select, insert, update, delete
  on public.books, public.members, public.issues
  to authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- Anonymous users get nothing. Authenticated librarians manage all records.
-- ---------------------------------------------------------------------------

alter table public.books enable row level security;
alter table public.members enable row level security;
alter table public.issues enable row level security;

create policy "Authenticated users manage books"
  on public.books
  for all
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated users manage members"
  on public.members
  for all
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated users manage issues"
  on public.issues
  for all
  to authenticated
  using (true)
  with check (true);

-- Migration 002: keep copy counts consistent when total_copies changes.

-- BookNest: keep copy counts consistent when total_copies changes.
-- Run this after 001_schema.sql. Safe to run again.

create or replace function public.sync_available_copies()
returns trigger
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_active_copies integer;
begin
  -- Copies currently on loan = old total - old available.
  v_active_copies := old.total_copies - old.available_copies;

  if new.total_copies < v_active_copies then
    raise exception
      'Total copies cannot be lower than the number of active loans (%).',
      v_active_copies
      using errcode = 'P0001';
  end if;

  if new.total_copies <> old.total_copies then
    new.available_copies := new.total_copies - v_active_copies;
  end if;

  return new;
end;
$$;

drop trigger if exists books_sync_available_copies on public.books;

create trigger books_sync_available_copies
before update of total_copies on public.books
for each row
execute function public.sync_available_copies();
```

## Appendix B. Screenshot checklist

Required real screenshots. Filenames are exact. Nine PNG files are present in
`report/screenshots/`. Chapter 4 embeds them. No fake screenshots are included.
Existing screenshots still require checking for private data, accuracy, and
readability. The `return-book-with-fine.png` content needs verification or
replacement if it does not show a collected late fine. Full instructions are in
`report/screenshots/NEEDED.md`.

| Filename | Figure | Required content |
| --- | --- | --- |
| `login.png` | Figure 4.1 | Login page; no private password or account detail. |
| `dashboard.png` | Figure 4.2 | Dashboard counts, actions, attention, recent loans, health. |
| `books-list.png` | Figure 4.3 | Books list, search, copy counts, actions. |
| `add-book.png` | Figure 4.4 | Add Book form with safe test data. |
| `members.png` | Figure 4.5 | Member directory with safe test members. |
| `issue-book.png` | Figure 4.6 | Issue form, selected test book/member, rules. |
| `return-book-with-fine.png` | Figure 4.7 | Real late-return output or success showing actual fine. |
| `overdue-list.png` | Figure 4.8 | Overdue list, days late, fines, summary, return. |
| `mobile-view.png` | Figure 4.9 | 360 px responsive view. |

## Appendix C. Known mismatches between docs and code

The repository documentation was checked against code and SQL. No project code
was changed for this report. These mismatches should be corrected in docs or
code separately.

| Source | What it says | What code or SQL shows |
| --- | --- | --- |
| `docs/architecture.md`, folder structure | Root HTML has one font. | `app/layout.tsx` loads and applies **Inter** and **Sora**; `app/globals.css` sets body Inter and heading Sora. |
| `docs/architecture.md`, section 5 | Issue Book Flow says UI arrives in the next phase; database contract already exists. | Issue Book is implemented in `app/(app)/issues/page.tsx`, `components/issues/issue-form.tsx`, `lib/actions/issues.ts`, and `issue_book`. |
| `docs/architecture.md`, Issue Book Flow | Successful issue revalidation includes overdue in repository diagram wording. | `issueBook` revalidates `/issues`, `/dashboard`, `/books`, `/members`; it does not call `revalidatePath("/overdue")`. Overdue can reflect changes on a fresh request, but it is not explicitly revalidated by `issueBook`. |
| `docs/requirements.md`, FR-15 | Active loans labelled `Issued`; completed loans labelled `Returned`; returned label uses teal in wording. | Active loans show `Issued`; returns show success; returned loans are removed from active lists. No rendered `Returned` badge or separate returned-loan list was found in `app/` or `components/`. |
| `docs/requirements.md`, FR-05 | Book `view` is listed. | Book list shows details and Edit/Delete; no separate book-view page was found. |
| `CLAUDE.md`, UI rules | Hard-coded raw colors should not be scattered; token names are preferred. | Theme tokens are used in the reviewed app shell; generated `.opencode` tooling is separate. Any raw values in printed diagrams are report assets, not app components. No app mismatch was confirmed in this source review. |
| `docs/project-report.md` and `docs/database-crud-guide.md` | Earlier generated reports. | Formal `report/` output rechecks claims against current code. Some earlier wording is less precise than this report; repository docs were not corrected in this task. |
| `docs/requirements.md`, report scope | Report exports are listed as out of scope. | This separate printable project report is generated; no app report-export feature was added. |

## Appendix D. TODOs and unconfirmed items

### Required project details

- `[TODO: course name and code]`
- `[TODO: university, department]`
- `[TODO: semester, date]`
- `[TODO: faculty name and designation]`
- `[TODO: group, section]`
- `[TODO: member name, student ID, contribution for each member]`
- `[TODO: project title confirmation; repository uses BookNest, task gives full title]`
- `[TODO: faculty formatting rules, page limit, font, margins, cover format]`
  Current output uses A4, 2.5 cm margins, Times New Roman 12 pt, 1.5 line
  spacing, justified body, footer page numbers unless faculty says otherwise.
- `[TODO: diagrams faculty expects; currently unknown. Added use case, ER, DFD
  level 0, DFD level 1, architecture, module, flowcharts, sequence. Class
  diagram not added because app uses components/functions, not classes; add if
  faculty requires.]`
- `[TODO: contribution of each member; choose actual module or write TODO.]`

### Required testing evidence

- `[TODO: fill Pass, Fail, Blocked, or Not run for every test after actual
  testing; currently four repo-recorded Pass and 47 Not run.]`
- `[TODO: tester name, test date, test environment, test data, production URL
  if safe.]`
- `[TODO: authenticated login, logout, book CRUD, member CRUD, issue, return,
  late fine, max-loan, no-copy, duplicate, delete-history, concurrency, RLS
  live checks.]`
- `[TODO: actual Pass/Fail result for rendered screenshots and print layout
  after screenshots are added.]`
- `[TODO: confirm current Node.js version requirement for Next.js if faculty
  needs it; not pinned in package.json.]`

### Required production confirmation

- `[TODO: verify Vercel production URL and deployed revision.]`
- `[TODO: verify production Supabase project.]`
- `[TODO: verify migration 001 on fresh project.]`
- `[TODO: verify migration 002 on existing or fresh project.]`
- `[TODO: verify public-sign-up disabled.]`
- `[TODO: verify librarian account created and confirmed.]`
- `[TODO: verify no secrets in Git, screenshots, PDF, DOCX, or logs.]`
- `[TODO: verify backups and restore.]`
- `[TODO: verify current Vercel and Supabase pricing/plan if mentioned.]`
- `[TODO: verify university backup, printing, font, margins, page-limit rules.]`

### Report build notes

- Pandoc was checked and is not installed. Install command on Debian or Ubuntu:
  `sudo apt-get update && sudo apt-get install pandoc`. No silent install was
  performed. This output was generated with the repository fallback DOCX
  builder. `report/build.sh` uses Pandoc automatically if it is installed.
- PDF output is generated only if a working rendering engine is available.
- Mermaid PNG diagrams were rendered from `.mmd` source. Screenshots were not
  fabricated.
- `[TODO: compare printed pages in Microsoft Word or LibreOffice after final
  screenshots are inserted; confirm tables do not split awkwardly.]`
- `[TODO: confirm no em dash characters, secrets, invented test results, or
  invented features before final submission.]`
