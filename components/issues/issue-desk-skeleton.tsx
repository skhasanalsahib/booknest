import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function IssueDeskSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-7 w-64" />
        <Skeleton className="h-4 w-full max-w-xl" />
      </div>
      <Skeleton className="h-10 w-64 rounded-field" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.6fr)]">
        <Card className="space-y-5 p-6 sm:p-8">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-11 w-full rounded-field" />
          <Skeleton className="h-11 w-full rounded-field" />
          <div className="flex justify-end border-t border-line pt-5">
            <Skeleton className="h-10 w-28 rounded-field" />
          </div>
        </Card>
        <Card className="space-y-4 p-5">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-4/6" />
        </Card>
      </div>
    </div>
  );
}
