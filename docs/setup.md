# BookNest — Supabase Setup

You need one Supabase project, one SQL run, and one librarian account. The app code
never creates or changes Supabase resources.

## 1. Create the project

1. Sign in at https://supabase.com and create a new project.
2. Wait until the database is ready.
3. Open **Project Settings → API**.
4. Copy the **Project URL** and the **anon / public** key.

## 2. Configure local environment

Create `.env.local` in the repository root (copy `.env.example`):

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Do not add the service-role key to this file. It must not reach the browser.

## 3. Run the schema

1. In Supabase, open **SQL Editor → New query**.
2. Paste the full contents of `supabase/migrations/001_schema.sql`.
3. Click **Run** (or press Ctrl/Cmd + Enter).
4. Confirm there are no errors. This creates `books`, `members`, `issues`, the
   indexes, RLS policies, and the `issue_book` / `return_book` functions.

Run this file once on a fresh project. It does not drop existing tables, so re-running
it after a partial failure may produce "already exists" errors.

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
   10 members).
5. Sign out and confirm you return to `/login`.

## 8. Deploy to Vercel

1. Import the repository into Vercel.
2. Add the same two variables in **Project → Settings → Environment Variables**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Deploy with the default Next.js settings.
4. Visit the deployed URL and repeat the login check.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| "Supabase is not configured" | `.env.local` exists, names are exact, restart `npm run dev`. |
| Dashboard error after login | Schema was run; RLS is enabled; user is signed in. |
| Login says incorrect credentials | User exists in **Authentication → Users** and is confirmed. |
| Counts are zero | Run `supabase/seed.sql`, or add data in the next phase. |
| RLS permission error | The request has no session, or the policies were not created. Re-run the schema on a fresh project. |
