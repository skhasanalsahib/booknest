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
