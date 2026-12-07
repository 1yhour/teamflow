import { Skeleton } from "@/components/ui/skeleton";

/** Placeholder that matches the 3-up team card grid footprint. */
export function MyTeamsSkeleton() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading your teams</span>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="min-h-[275px] rounded-xl border border-border bg-card p-[25px] shadow-stat"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <Skeleton className="size-11 shrink-0 rounded-lg" />
                <div className="space-y-2">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-4 w-24" />
                </div>
              </div>
              <Skeleton className="h-5 w-14 rounded-md" />
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <Skeleton className="h-[70px] rounded-lg" />
              <Skeleton className="h-[70px] rounded-lg" />
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-border pt-[17px]">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-[34px] w-28 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
