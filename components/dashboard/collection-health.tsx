import { Layers } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { CategorySummary } from "@/lib/types";

export function CollectionHealth({
  availableCopies,
  issuedCopies,
  categories,
}: {
  availableCopies: number;
  issuedCopies: number;
  categories: CategorySummary[];
}) {
  const totalCopies = availableCopies + issuedCopies;
  const availablePercent =
    totalCopies > 0 ? Math.round((availableCopies / totalCopies) * 100) : 0;

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-ink">Collection health</h2>
          <p className="mt-0.5 text-xs text-muted">
            Available copies versus copies on loan
          </p>
        </div>
        <Badge variant="primary">
          <Layers className="size-3.5" aria-hidden="true" />
          {categories.length} {categories.length === 1 ? "category" : "categories"}
        </Badge>
      </div>

      <div className="mt-4 flex items-end justify-between gap-4">
        <div>
          <p className="text-2xl font-semibold tracking-tight text-ink tabular-nums">
            {availableCopies}
          </p>
          <p className="mt-0.5 text-xs text-muted">available</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-semibold tracking-tight text-ink tabular-nums">
            {issuedCopies}
          </p>
          <p className="mt-0.5 text-xs text-muted">on loan</p>
        </div>
      </div>

      {totalCopies === 0 ? (
        <p className="mt-4 rounded-field bg-surface-muted px-3 py-3 text-xs leading-5 text-muted">
          No copies in the collection yet. Add a book to see copy health.
        </p>
      ) : (
        <>
          <div
            className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-surface-muted"
            role="img"
            aria-label={`${availablePercent}% of copies available`}
          >
            <div
              className="bg-success"
              style={{ width: `${availablePercent}%` }}
            />
            <div className="flex-1 bg-warning" />
          </div>
          <div className="mt-1.5 flex justify-between text-[11px] font-medium text-muted tabular-nums">
            <span>{availablePercent}% available</span>
            <span>{100 - availablePercent}% on loan</span>
          </div>
        </>
      )}

      {categories.length > 0 ? (
        <div className="mt-5 space-y-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
            Top categories
          </p>
          {categories.slice(0, 4).map((category) => {
            const percent =
              totalCopies > 0
                ? Math.round((category.totalCopies / totalCopies) * 100)
                : 0;

            return (
              <div key={category.category}>
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="truncate font-medium text-ink">
                    {category.category}
                  </span>
                  <span className="shrink-0 text-muted tabular-nums">
                    {category.totalCopies}{" "}
                    {category.totalCopies === 1 ? "copy" : "copies"}
                  </span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
    </Card>
  );
}
