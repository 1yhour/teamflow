import { PageBody } from "@/features/navigation/components/PageBody";
import { Skeleton } from "@/components/ui/skeleton";

/** Matches the projects header and 3-up card grid footprint. */
export function TeamProjectsSkeleton() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading projects</span>

      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 pt-5 pb-[21px] sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="min-w-0 space-y-2">
            <Skeleton className="h-[18px] w-48" />
            <div className="flex items-center gap-3">
              <Skeleton className="h-8 w-56 max-w-full" />
              <Skeleton className="h-5 w-20 rounded-md" />
            </div>
            <Skeleton className="h-4 w-96 max-w-full" />
          </div>
          <Skeleton className="h-9 w-32 rounded-lg" />
        </div>
      </header>

      <PageBody>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="min-h-[200px] rounded-xl border border-border bg-card p-6 shadow-stat"
            >
              <div className="flex items-start gap-3">
                <Skeleton className="size-11 shrink-0 rounded-lg" />
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </div>

              <div className="mt-4 space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>

              <div className="mt-6 flex items-center gap-2 border-t border-border pt-4">
                <Skeleton className="size-4 rounded" />
                <Skeleton className="h-4 w-28" />
              </div>
            </div>
          ))}
        </div>
      </PageBody>
    </div>
  );
}
