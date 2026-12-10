# BookNest

BookNest is a web-based Library Management Information System for a small university
library. The librarian signs in to manage books, members, loans, returns, and overdue
fines. Built as a 4th-semester software development project with a real Postgres
database and a live deployment.

**Status:** Build complete — all planned modules built: auth, dashboard, Books,
Members, Issue/Return, and Overdue. Lint, typecheck, build, unauthenticated redirects,
and anonymous RLS checks pass. Authenticated live test runs and Vercel deployment
remain with the owner.

## Features

Scope:

- Login and logout for the librarian.
- Dashboard with live counts, quick actions, overdue attention, recent loans, and collection health.
- Books catalogue with unique ISBN, multiple authors, and copy tracking.
- Members directory with unique member codes and contact details.
- Issue and return workflow with a 14-day loan period.
- Overdue list with days late, fine amount, and inline return.
- Responsive sidebar and header with quick actions.
- Loading, empty, and error states throughout.

## Business Rules

- Loan period is 14 days; due date is issue date + 14 days.
- Fine is 5 Tk per late day, 0 Tk when returned on time.
- A member can have at most 3 active loans.
- A book cannot be issued when no copies are available.
- Issuing subtracts one available copy; returning adds one back.
- A book or member with loan history cannot be deleted.
- ISBN and member code are unique.
- A book may have multiple authors, entered as a comma-separated list.
- Currency is Tk (`৳`); dates display as `DD MMM YYYY`.

These rules are enforced in Postgres constraints, RLS, and the `issue_book` /
`return_book` functions.

## Stack

- Next.js 16.5 (App Router) + React 19 + TypeScript
- Tailwind CSS 4 with theme tokens
- Supabase Postgres + Supabase Auth
- Vercel free deployment
- `lucide-react` icons

## Local Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create the Supabase project

1. Create a project at https://supabase.com.
2. Open **Project Settings → API** and copy the base project URL and the public key.
   Older dashboards call it `anon`; newer dashboards call it `publishable`.
3. Copy `.env.example` to `.env.local` and fill both values:

```bash
cp .env.example .env.local
```

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co

# Older dashboard name:
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Newer dashboard name (use instead of the line above):
# NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

Set one key variable. Use the base URL only, not `/rest/v1`. The bare URL showing
`{"error":"requested path is invalid"}` in a browser is normal.
Never put the service-role key in this file or any `NEXT_PUBLIC_` variable.

### 3. Create the database

Follow `docs/setup.md`. In short:

1. Paste `supabase/migrations/001_schema.sql` into the Supabase SQL editor and run it.
2. Paste `supabase/migrations/002_book_copies.sql` into a new query and run it. If you
   already ran the first migration, run only this one.
3. Paste `supabase/seed.sql` into a new query and run it for sample data.
4. Create the librarian user in **Authentication → Users** and disable public sign-up.

### 4. Run the app

```bash
npm run dev
```

Open http://localhost:3000. You are redirected to `/login`; sign in with the librarian
account created in Supabase.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server. |
| `npm run lint` | Run ESLint. |
| `npm run build` | Production build and TypeScript check. |
| `npm run start` | Serve the production build. |

## Project Structure

```txt
app/                  App Router pages, login, authenticated route group
components/           Layout, dashboard, books, members, and UI components
lib/supabase/         Browser, server, and proxy Supabase clients
lib/data/             All database and auth reads
lib/actions/          Server actions (auth, books, members)
supabase/             Migration SQL and seed data
docs/                 Requirements, database, architecture, tests, setup
proxy.ts              Session refresh and auth redirects (Next.js 16)
```

## Documentation

- [Requirements](docs/requirements.md)
- [Database design](docs/database.md)
- [Simple database CRUD guide](docs/database-crud-guide.md)
- [Architecture](docs/architecture.md)
- [Test cases](docs/test-cases.md)
- [Supabase setup](docs/setup.md)
- [Project guide](CLAUDE.md)

## Team

| Name | Student ID | Role |
| --- | --- | --- |
| [Name, ID] | [ID] | [Role] |
| [Name, ID] | [ID] | [Role] |
| [Name, ID] | [ID] | [Role] |

## Deployment

1. Import the repository into Vercel.
2. Add `NEXT_PUBLIC_SUPABASE_URL` and either `NEXT_PUBLIC_SUPABASE_ANON_KEY` or
   `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in the Vercel project settings.
3. Deploy with the default Next.js build settings.
4. Open the deployed `/login`, sign in, and confirm the dashboard and seeded Books,
   Members, Issues, and Overdue screens load. Sign out and confirm `/dashboard`
   redirects back to `/login`.

The Supabase project and Vercel project are managed by the team, not by the codebase.
