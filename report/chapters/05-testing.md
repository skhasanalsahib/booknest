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
