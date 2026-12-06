# BookNest — Architecture

## 1. System Overview

```mermaid
flowchart LR
    L[Librarian browser] -->|HTTPS| V[Vercel<br/>Next.js 16 App Router]
    V -->|proxy.ts session check| SA[Supabase Auth]
    V -->|Server Components<br/>Server Actions<br/>lib/data| DB[(Supabase Postgres)]
    DB -->|RLS + functions| DB
    V -->|public key over HTTPS| SA
```

- **Next.js on Vercel** renders the UI, runs server actions, and keeps the browser
  away from direct database credentials.
- **Supabase Auth** stores the librarian account and session.
- **Supabase Postgres** stores all data. Constraints, RLS, and RPC functions enforce
  the business rules even if someone bypasses the UI.
- **Vercel** hosts the production build. Supabase hosts the database and auth.

Only `NEXT_PUBLIC_SUPABASE_URL` and the public key (either
`NEXT_PUBLIC_SUPABASE_ANON_KEY` or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) are
available to the browser. The service-role key is not used by this project.

## 2. Rendering and Data Flow

- `app/(app)/layout.tsx` protects the authenticated area. It reads the current user
  through the data layer and renders the app shell inside a Suspense boundary.
- `proxy.ts` runs before routes. It refreshes the Supabase session from cookies and
  redirects unauthenticated requests to `/login`. It is not the only check: server
  data reads also require a user.
- Server Components fetch data through `lib/data/`. They never call Supabase from a
  presentational component.
- Server Actions handle login, logout, and book mutations. They validate input on the
  server and return clear error messages.
- `lib/supabase/server.ts` creates a fresh SSR client for each request with the
  request cookies. `lib/supabase/client.ts` is available for future browser-side
  interactions and uses the public key.
- With Cache Components enabled, request-time reads sit behind Suspense boundaries.
  The dashboard summary streams in with a skeleton; the shell has its own fallback.

## 3. Folder Structure

```txt
proxy.ts                     session refresh + optimistic auth redirects
app/
  layout.tsx                 root HTML, one font, metadata
  globals.css                Tailwind import + design tokens
  page.tsx                   redirects to /dashboard
  login/
    page.tsx                 login screen
    login-form.tsx           client form with useActionState
  (app)/
    layout.tsx               authenticated shell + user/overdue read
    dashboard/page.tsx       summary cards
    books/
      page.tsx               catalogue list, search, and flash messages
      new/page.tsx           add-book form
      [id]/edit/page.tsx     edit-book form
    members/page.tsx         placeholder for next phase
    issues/page.tsx          placeholder for next phase
    overdue/page.tsx         placeholder for next phase
    error.tsx                friendly recovery screen
components/
  layout/                    app shell, sidebar, header
  dashboard/                 summary cards + skeleton
  books/                     book list, search, form, delete button, skeletons
  ui/                        button, card, badge, empty state, skeleton, field, notice
lib/
  supabase/                  config, browser client, server client, proxy client
  data/                      auth, dashboard, and books queries
  actions/                   auth and books server actions
  validation.ts              shared UUID validation
  types.ts                   shared row/count/form types
supabase/
  migrations/001_schema.sql  tables, constraints, indexes, RLS, RPCs
  migrations/002_book_copies.sql  total-copies trigger
  seed.sql                   demo data
docs/                        planning and operating documents
```

## 4. Authentication Flow

```mermaid
sequenceDiagram
    participant B as Browser
    participant P as proxy.ts
    participant A as Supabase Auth
    participant S as Server Component

    B->>P: GET /dashboard
    P->>A: auth.getUser() using request cookies
    alt no valid session
        A-->>P: no user
        P-->>B: 307 redirect /login
    else valid session
        A-->>P: user
        P-->>S: forward request
        S->>S: data layer also verifies user
        S-->>B: app shell + dashboard
    end
```

Login:

1. The form posts to the `login` Server Action.
2. The action validates email/password and calls
   `supabase.auth.signInWithPassword`.
3. Supabase sets session cookies through `@supabase/ssr`.
4. The action redirects to `/dashboard`.

Logout calls `supabase.auth.signOut`, clears the session cookies, and redirects to
`/login`.

## 5. Issue Book Flow

The UI for this flow arrives in the next phase; the database contract already exists.

```mermaid
sequenceDiagram
    participant L as Librarian UI
    participant SA as Server Action
    participant DB as Postgres issue_book()
    participant T as books + issues

    L->>SA: book_id, member_id
    SA->>SA: validate input
    SA->>DB: rpc('issue_book', ...)
    DB->>DB: require authenticated user
    DB->>T: lock book and member, check copies and active count
    alt rule violated
        DB-->>SA: raise exception
        SA-->>L: clear error message
    else allowed
        DB->>T: insert issue, due = today + 14
        DB->>T: available_copies = available_copies - 1
        DB-->>SA: new issue row
        SA->>SA: revalidate dashboard/overdue
        SA-->>L: success
    end
```

The check and the two writes happen in one transaction. A failed request leaves no
partial loan or copy change.

## 6. Return Book Flow

```mermaid
sequenceDiagram
    participant L as Librarian UI
    participant SA as Server Action
    participant DB as Postgres return_book()
    participant T as books + issues

    L->>SA: issue_id
    SA->>DB: rpc('return_book', issue_id)
    DB->>DB: require authenticated user
    DB->>T: lock issue row
    alt already returned or missing
        DB-->>SA: raise exception
        SA-->>L: clear error message
    else active
        DB->>DB: fine = max(0, today - due_date) * 5
        DB->>T: set return_date and fine_amount
        DB->>T: available_copies = available_copies + 1
        DB-->>SA: updated issue row
        SA-->>L: success with fine
    end
```

## 7. Books Module Flow

- `/books` reads the catalogue through `getBooks(query)` and renders a responsive
  list. Search is a plain GET form, so it works without JavaScript and remains
  shareable through the `q` parameter.
- `/books/new` and `/books/[id]/edit` use one client form. Server Actions validate all
  fields, normalize the ISBN, and return field-level errors through `useActionState`.
- Creating a book sets `available_copies = total_copies`. Editing total copies relies
  on the `002` trigger to preserve active loans and reject impossible values.
- Deleting a book uses the foreign-key restriction as the guard. If loan history
  exists, the action returns a clear message instead of deleting.
- Successful mutations revalidate `/books` and `/dashboard`, then redirect with a
  success message.

## 8. Security Model

- RLS is enabled on every table; authenticated users have full library access, while
  `anon` has none.
- The proxy redirect is an optimistic check for a good user experience, not the only
  authorization layer. Server Components and Server Actions re-check the session.
- Mutations that affect rules go through Postgres functions or triggers. The UI
  cannot mark a loan returned without computing the fine and restoring the copy, and
  it cannot set total copies below active loans.
- Deleting books/members is blocked by foreign keys when loan history exists.
- Secrets stay in `.env.local` (local) and Vercel environment variables (production).

## 9. Deployment

1. Run the SQL migrations (`001`, then `002`) and seed in Supabase.
2. Create the librarian account manually in Supabase Auth.
3. Import the repository into Vercel.
4. Set the two public Supabase environment variables in Vercel.
5. Deploy. The default Next.js build command and output are used.

No Supabase or Vercel resources are created by the codebase; the owner runs those
steps.
