# BookNest — Supabase Setup

You need one Supabase project, one SQL run, and one librarian account. The app code
never creates or changes Supabase resources.

## 1. Create the project

1. Sign in at https://supabase.com and create a new project.
2. Wait until the database is ready.
3. Open **Project Settings → API**.
4. Copy the **Project URL** (the base URL ending in `.supabase.co`, not a path such as
   `/rest/v1`) and the public key.
5. The public key is called **anon public** on older dashboards and **publishable** on
   newer dashboards. Both work. The app accepts either environment variable name.

## 2. Configure local environment

Create `.env.local` in the repository root (copy `.env.example`):

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co

# Older dashboard name:
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Newer dashboard name (use this instead of the line above):
# NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

Set one key variable, not both. Do not add the service-role key to this file. It must
not reach the browser.

Restart `npm run dev` after changing `.env.local`.

> Visiting the bare project URL in a browser shows
> `{"error":"requested path is invalid"}`. That is normal for Supabase; it is still
> the correct base URL for the app.

## 3. Run the schema

1. In Supabase, open **SQL Editor → New query**.
2. Paste the full contents of `supabase/migrations/001_schema.sql`.
3. Click **Run** (or press Ctrl/Cmd + Enter).
4. Confirm there are no errors. This creates `books`, `members`, `issues`, the
   indexes, RLS policies, and the `issue_book` / `return_book` functions.
5. Open a new query, paste `supabase/migrations/002_book_copies.sql`, and run it.
   This adds the trigger that keeps `available_copies` correct when total copies
   change.

Run these files on a fresh project. `001_schema.sql` does not drop existing tables, so
re-running it after a partial failure may produce "already exists" errors. If your
project already ran `001_schema.sql`, run only `002_book_copies.sql`.

## 4. Load sample data (optional but recommended)

1. In **SQL Editor → New query**, paste `supabase/seed.sql`.
2. Click **Run**.

The seed file **truncates and replaces** the three tables. It inserts 20 books,
10 members, and 8 loans (3 overdue) so the dashboard and demo have realistic data.

To start empty instead, skip this step. The dashboard will show zeroes and the empty
state.

## 5. Create the librarian account

1. Open **Authentication → Users**.
2. Click **Add user → Create new user**.
3. Enter the librarian's email and a password.
4. Enable **Auto Confirm User** so the account works immediately.
5. Save the credentials somewhere safe for the demo.

Only this account signs in. There is no member login.

## 6. Disable public sign-up

1. Open **Authentication → Providers → Email**.
2. Turn off **Allow new users to sign up** (or the equivalent "Enable sign-ups"
   toggle in your Supabase version).
3. Save.

This prevents strangers from creating accounts even if they find the login page.

## 7. Verify

```bash
npm run dev
```

1. Open http://localhost:3000.
2. You should be redirected to `/login`.
3. Sign in with the librarian account.
4. The dashboard should show the seed counts (51 total copies, 5 issued, 3 overdue,
   10 members), quick actions, the top overdue loans, recent loans, and collection
   health.
5. Open **Books**. The seeded catalogue should appear. Try a search, then add, edit,
   and delete a test book. Add a book with two comma-separated authors.
6. Open **Members**. The seeded directory should appear. Try a search, then add, edit,
   and delete a test member. A member with loan history should refuse deletion.
7. Open **Issue/Return**. Issue an available book to an eligible member; confirm the
   due date is 14 days out and the copy count drops. Return an active loan; confirm
   the copy is restored and any late fine appears.
8. Open **Overdue**. Seeded overdue loans should show days late and fines. Return one
   inline and confirm the row disappears while the success notice stays on the page.
9. Sign out and confirm you return to `/login`.

## 8. Deploy to Vercel

1. Import the repository into Vercel.
2. Add the same two variables in **Project → Settings → Environment Variables**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` **or**
     `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
3. Deploy with the default Next.js settings.
4. Visit the deployed `/login`, sign in, and check the dashboard plus Books, Members,
   Issue/Return, and Overdue.
5. Sign out and confirm `/dashboard` redirects to `/login`.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| "Supabase is not configured" | `.env.local` exists, key variable is filled, then restart `npm run dev`. |
| Project URL returns `requested path is invalid` | Normal at the bare URL. Use it as-is, without `/rest/v1` or another path. |
| Dashboard error after login | Schema was run; RLS is enabled; user is signed in. |
| Login says incorrect credentials | User exists in **Authentication → Users** and is confirmed. |
| Counts are zero | Run `supabase/seed.sql`, or add books and members in the app. |
| Editing total copies fails | Run `002_book_copies.sql`; total cannot be lower than active loans. |
| `permission denied for table ...` | Expected without a signed-in session. RLS and grants are working. |
| RLS permission error while signed in | Confirm the schema completed without errors, then re-run on a fresh project. |
