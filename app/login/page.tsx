import type { Metadata } from "next";
import {
  BarChart3,
  BookMarked,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Sign in",
};

const HIGHLIGHTS = [
  {
    icon: CheckCircle2,
    text: "14-day loans with automatic 5 Tk daily fines",
  },
  {
    icon: ShieldCheck,
    text: "Librarian-only access backed by Supabase Auth",
  },
  {
    icon: BarChart3,
    text: "Live counts for books, loans, and overdue items",
  },
];

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen items-center overflow-hidden bg-canvas px-4 py-10 sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -right-24 size-80 rounded-full bg-primary-soft/70 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -left-24 size-96 rounded-full bg-warning-soft/60 blur-3xl"
      />

      <div className="relative mx-auto grid w-full max-w-6xl gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="hidden flex-col justify-between rounded-card bg-primary-strong p-10 text-white shadow-lift lg:flex">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-field bg-white/12">
                <BookMarked className="size-6" aria-hidden="true" />
              </span>
              <div>
                <p className="text-lg font-semibold tracking-tight">BookNest</p>
                <p className="text-sm text-white/65">Library manager</p>
              </div>
            </div>

            <h2 className="mt-14 max-w-sm text-4xl leading-tight font-semibold tracking-tight">
              A calmer way to run a small library.
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-6 text-white/70">
              Keep the catalogue, members, loans, and fines in one place. Built
              for one librarian and a busy front desk.
            </p>
          </div>

          <ul className="my-12 space-y-4">
            {HIGHLIGHTS.map((highlight) => {
              const Icon = highlight.icon;
              return (
                <li
                  key={highlight.text}
                  className="flex items-start gap-3 text-sm text-white/80"
                >
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-white/12">
                    <Icon className="size-3.5" aria-hidden="true" />
                  </span>
                  {highlight.text}
                </li>
              );
            })}
          </ul>

          <p className="text-xs text-white/55">
            University semester project · Next.js, Supabase, Vercel
          </p>
        </section>

        <section className="rounded-card border border-line bg-surface p-6 shadow-card sm:p-8 lg:p-10">
          <div className="flex items-center gap-3 lg:hidden">
            <span className="flex size-10 items-center justify-center rounded-field bg-primary text-white">
              <BookMarked className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-base font-semibold tracking-tight text-ink">
                BookNest
              </p>
              <p className="text-xs text-muted">Library manager</p>
            </div>
          </div>

          <div className="mt-8 lg:mt-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
              Librarian access
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
              Welcome back
            </h1>
            <p className="mt-1.5 text-sm leading-6 text-muted">
              Sign in with the librarian account created in Supabase.
            </p>
          </div>

          <LoginForm />

          <p className="mt-8 border-t border-line pt-5 text-xs leading-5 text-muted">
            There is no member sign-up. If sign-in reports a configuration
            problem, check the Supabase values in{" "}
            <code className="rounded bg-surface-muted px-1.5 py-0.5 text-ink-soft">
              .env.local
            </code>
            .
          </p>
        </section>
      </div>
    </main>
  );
}
