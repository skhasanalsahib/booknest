# Screenshots needed

Save each real screenshot with the exact filename shown. Save files in this
directory. Do not create fake screenshots. Nine PNGs are present. Existing
screenshots must be checked for accuracy, readability, and privacy before
submission. `return-book-with-fine.png` needs verification or replacement if it
does not show a collected late fine. Use test or sample data only after checking
that no real member details, passwords, API keys, project keys, service-role
keys, private phone numbers, private email addresses, or private member data
appear. Crop browser password areas, operating-system status bars, Supabase
keys, Vercel environment values, `.env.local`, terminal output, and private URLs
if needed.

For printable output, use clear PNG images, at least 1400 px wide when practical.
Keep text readable in black and white printing. Add short captions in the report.
Re-render `report/BookNest-Report.docx` after adding files.

| Filename | Figure | What to show | Suggested setup |
| --- | --- | --- | --- |
| `login.png` | Figure 4.1 | BookNest login page. | Open `/login`. Hide any entered password or email if private. Show BookNest name, heading, email/password fields, Sign in button. |
| `dashboard.png` | Figure 4.2 | Librarian dashboard. | Sign in. Capture summary cards, quick actions, overdue items, recent loans, collection health. Use test or seeded data only. |
| `books-list.png` | Figure 4.3 | Books catalogue. | Open `/books`. Show several test/sample books, titles, authors, ISBNs, categories, available/total copies, Edit/Delete actions, search, Add Book. |
| `add-book.png` | Figure 4.4 | Add Book form. | Open `/books/new`. Show title, authors, ISBN, category, total copies, hints, Add book button. Use no real data. |
| `members.png` | Figure 4.5 | Members directory. | Open `/members`. Show test members, member code, name, email/phone only if safe sample data, search, Edit/Delete, Add Member. |
| `issue-book.png` | Figure 4.6 | Issue Book form. | Open `/issues?mode=issue`. Show available book, eligible member, desk rules, due-date note, readiness counts, Issue book. Use test data. |
| `return-book-with-fine.png` | Figure 4.7 | Return Book with late fine. | Show an active late loan before return, current fine, or the success notice after return saying `Fine collected`. Use test data and verify exact amount. Do not fake output; screenshot must match actual app. |
| `overdue-list.png` | Figure 4.8 | Overdue list. | Open `/overdue`. Show summary counts, total outstanding fine, days late, current fine, member/book details, Return action. Use test/sample overdue loans. |
| `mobile-view.png` | Figure 4.9 | Mobile view. | Use 360 px width. Show mobile menu or responsive dashboard/list. Confirm layout remains readable. Hide private data. |

Notes for `return-book-with-fine.png`: a screenshot is acceptable only after
checking actual database output. Capture real app output; do not edit amounts,
labels, or fine values into a fake image.
