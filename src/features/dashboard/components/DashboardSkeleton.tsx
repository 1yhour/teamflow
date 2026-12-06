import { PageBody } from "@/features/navigation/components/PageBody";
import { Skeleton } from "@/components/ui/skeleton";

export function DashboardSkeleton() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading dashboard</span>

      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 pt-5 pb-[21px] sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="space-y-2">
            <Skeleton className="h-[18px] w-56" />
            <Skeleton className="h-8 w-72" />
          </div>
          <Skeleton className="h-9 w-28 rounded-lg" />
        </div>
      </header>

      <PageBody>
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-[118px] rounded-xl" />
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <Skeleton className="h-[420px] rounded-xl lg:col-span-2" />
            <div className="space-y-6">
              <Skeleton className="h-[210px] rounded-xl" />
              <Skeleton className="h-[260px] rounded-xl" />
            </div>
          </div>
        </div>
      </PageBody>
    </div>
  );
}
