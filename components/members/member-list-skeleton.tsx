import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function MemberListSkeleton() {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-5 w-20 rounded-full" />
      </div>
      <div className="divide-y divide-line">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center"
          >
            <div className="flex flex-1 items-start gap-3">
              <Skeleton className="size-10 shrink-0 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-3 w-2/3" />
              </div>
            </div>
            <div className="flex gap-2">
              <Skeleton className="h-9 w-16 rounded-field" />
              <Skeleton className="h-9 w-20 rounded-field" />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
