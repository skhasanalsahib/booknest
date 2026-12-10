# BookNest — Project Guide

BookNest is a web-based Library Management Information System for a small university
library. A single librarian signs in and manages books, members, loans, returns, and
overdue fines. It is a semester project, so the code must stay readable and easy to
explain in a viva.

## Stack

- Next.js 16.5 (App Router), React 19, TypeScript
- Tailwind CSS 4 with theme tokens in `app/globals.css`
- Supabase (Postgres + Auth), deployed on Vercel free plans
- `@supabase/ssr`, `@supabase/supabase-js`, `lucide-react`

This is Next.js 16. Use `proxy.ts` (not `middleware.ts`), `await cookies()`, and the
installed docs under `node_modules/next/dist/docs/` before using an unfamiliar API.
Cache Components is enabled in `next.config.ts`; request-time reads belong inside a
Suspense boundary.

## Business Rules (source of truth)

- Loan period is 14 days. `due_date = issue_date + 14 days`.
- Fine is 5 Tk per late day; zero when returned on or before the due date.
- A member may have at most 3 active loans (`return_date is null`).
- A book cannot be issued when `available_copies = 0`.
- Issuing subtracts one available copy; returning adds one back.
- A book or member with loan history cannot be deleted.
- ISBN and member code are unique.
- A book may have one or more authors. They are stored as one comma-separated
  display string because the app does not browse by author.
- Currency is Tk (`৳`). Dates display as `DD MMM YYYY`.
- Issue and return must be atomic database functions, not multi-step UI writes.

## Folder Conventions

```txt
app/
  login/              public login page and its server action form
  (app)/              authenticated route group
    dashboard/        overview with counts, actions, attention, and health
    books/            Books list, search, add, and edit (Phase 2)
    members/          Members list, search, add, and edit (Phase 3)
    issues/           Issue / Return desk (Phase 4)
    overdue/          Overdue loans with inline return (Phase 5)
components/
  layout/             sidebar, header, app shell
  dashboard/          summary, quick actions, attention, health, loan preview
  books/              book list, search, form, delete controls
  members/            member list, search, form, delete controls
  issues/             issue form, active-loan list, return controls
  overdue/            overdue summary and loading skeleton
  ui/                 small reusable primitives
lib/
  supabase/           browser, server, and proxy clients only
  data/               all database queries, auth reads, shared issue helpers
  actions/            server actions (auth, books, members, issues)
  format.ts           date and currency display helpers
supabase/
  migrations/         SQL schema, RLS, and RPC functions
  seed.sql            development sample data
docs/                 requirements, database, architecture, tests, setup
```

Keep Supabase calls in `lib/supabase/` and `lib/data/`. Do not query the database
from presentational components. Use Server Components and Server Actions where
natural. Validate input on the client for feedback and on the server for safety.

## Commands

```bash
npm run dev      # start local development
npm run lint     # ESLint
npm run build    # production build + TypeScript check
npm run start    # run the production build
```

## Coding Rules

- Simple, boring, readable code. Comment the "why", not the "what".
- No dependency beyond Supabase, lucide-react, and the existing Tailwind setup
  without asking the project owner first.
- Use theme tokens (`bg-canvas`, `text-ink`, `border-line`, `bg-primary`, ...).
  Never scatter raw hex values through components.
- Every list needs a useful empty state and a loading state.
- Keep forms labelled and keyboard accessible; preserve visible focus styles.
- Theme: neutral `#f4f4f6` canvas, `#fafafa` surfaces, near-black text, and the
  `#5850af` accent used sparingly (roughly 10% of the interface). Sora is for
  headings and Inter for body/tagline text, with no other font families.
- Enforce business rules in Postgres, not only in the UI.
- Only the Supabase public key (anon or publishable) may reach the browser. Never
  expose the service-role key. The app accepts either env variable name.

## Git and Security Rules

- Never commit secrets. Use `.env.local`; commit `.env.example` with empty values.
- Enable RLS on every table; policies allow authenticated users only.
- Conventional commits: `feat:`, `fix:`, `docs:`, `chore:`.
- One logical change per commit. Do not push, force-push, or rewrite history unless
  the project owner asks.
- Do not create or modify Supabase/Vercel resources. Provide SQL and instructions.

## Current Status

- Phase 0: complete — plans, requirements, database, architecture, test cases,
  README, and environment example committed.
- Phase 1: complete — neutral theme and fonts, responsive app shell, Supabase
  auth/proxy/login/logout, schema + RLS + RPCs + seed, and live dashboard counts.
- Phase 2: complete — Books catalogue with search, add, edit, delete guard, copy
  counts, multiple authors, and the `002_book_copies.sql` trigger.
- Phase 3: complete — Members directory with search, add, edit, and delete guard.
- Phase 4: complete — Issue/Return desk with an availability-aware issue form, member
  loan limits, active-loan list, return with automatic fine, and success feedback.
- Phase 5: complete — Overdue list with days late, current fine, affected-member and
  outstanding-fine summary, inline return, and an all-clear empty state.
- Dashboard overview: counts plus quick actions, top overdue loans, latest active
  loans, collection health, and a first-run setup panel.
- Verified: `npm run lint`, `npx tsc --noEmit`, and `npm run build` pass. Protected
  routes redirect to `/login` without a session; anonymous reads and `issue_book`
  calls are denied by RLS/grants; Supabase public sign-up is disabled. The owner
  verified login and the Books flows live.
- Next: owner should run migration 002 if not already done, exercise Members,
  Issue/Return, Overdue, and dashboard live, then deploy to Vercel.
