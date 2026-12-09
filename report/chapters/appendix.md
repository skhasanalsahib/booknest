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
{{FULL_SCHEMA_SQL}}
```

## Appendix B. Complete scenario test checklist

Source: `docs/test-cases.md`. Status shown is copied from repository. No unrun
case is marked `Pass`. `Not run` means not confirmed, not `Fail`. No independent
result is invented. Four cases are recorded `Pass`; 47 are `Not run`; none are
recorded `Fail`. Conditional checks in Chapter 5 are separate from this table.

{{TEST_CASES_TABLE}}

## Appendix C. Screenshot checklist

Required real screenshots. Filenames are exact. Until each file exists in
`report/screenshots/`, Chapter 4 contains placeholder boxes. No fake screenshots
are included. Full instructions are in `report/screenshots/NEEDED.md`.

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

## Appendix D. Known mismatches between docs and code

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

## Appendix E. TODOs and unconfirmed items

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
