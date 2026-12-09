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
