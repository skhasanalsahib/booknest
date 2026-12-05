import { Skeleton } from "@/components/ui/skeleton";

export function AppShellSkeleton() {
  return (
    <div className="min-h-screen bg-canvas">
      <div className="fixed inset-y-0 left-0 hidden w-72 flex-col border-r border-line bg-surface p-4 lg:flex">
        <div className="flex items-center gap-3 border-b border-line pb-4">
          <Skeleton className="size-10 rounded-field" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-20" />
          </div>
        </div>
        <div className="mt-4 space-y-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-10 w-full rounded-field" />
          ))}
        </div>
      </div>

      <div className="lg:pl-72">
        <div className="border-b border-line px-4 py-4 sm:px-6 lg:px-10">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="mt-2 h-7 w-40" />
          <div className="mt-4 flex gap-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-9 w-28 rounded-field" />
            ))}
          </div>
        </div>

        <div className="px-4 pt-6 sm:px-6 lg:px-10">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-32 rounded-card" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
