"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl items-center">
      <Card className="w-full p-8 text-center">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-danger-soft text-danger">
          <AlertTriangle className="size-5" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-xl font-semibold tracking-tight text-ink">
          Something went wrong
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          We could not load this part of BookNest. Check the database setup and
          try again.
        </p>
        {process.env.NODE_ENV === "development" ? (
          <p className="mt-3 rounded-field bg-surface-muted px-3 py-2 text-left text-xs leading-5 text-ink-soft">
            {error.message}
          </p>
        ) : null}
        <Button onClick={reset} className="mt-6">
          Try again
        </Button>
      </Card>
    </div>
  );
}
