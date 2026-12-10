# 15. Conclusion

BookNest implements the planned library workflow. A librarian can manage books and members, search records, issue available copies, return active loans, view overdue items, calculate late fines, and inspect dashboard counts. PostgreSQL tables `books`, `members`, and `issues` store the data. Foreign keys preserve links. Uniqueness, non-null, check, copy-count, transaction, trigger, RLS, `issue_book`, `return_book`, 14-day, fine, and loan-limit rules protect data. The Next.js interface is responsive, and Supabase and Vercel provide hosting.

**Limits.** There is no member login, reservation, renewal, payment collection, barcode scanning, multi-branch operation, multi-role access, email reminder, report export, separate author table, or individual physical-copy row. Returned `fine_amount` records a calculated fine, not payment.

**Future ideas.**

1. Add automated database and browser tests, including late-return, max-loan, no-copy, RLS, and concurrent issue cases.
2. Add member accounts and member-specific loan history with separate permissions.
3. Add reminders for due and overdue books after checking privacy and notification rules.
4. Add reservations or renewals with clear copy-count, due-date, fine, and queue rules.
