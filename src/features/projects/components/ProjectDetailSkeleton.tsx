import { PageBody } from "@/features/navigation/components/PageBody";
import { Skeleton } from "@/components/ui/skeleton";

/** Matches the project detail header, progress panel, milestone list, and form. */
export function ProjectDetailSkeleton() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading project</span>

      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 pt-5 pb-[21px] sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="min-w-0 space-y-2">
            <Skeleton className="h-[18px] w-64 max-w-full" />
            <Skeleton className="h-8 w-72 max-w-full" />
            <Skeleton className="h-5 w-96 max-w-full" />
          </div>
          <Skeleton className="h-10 w-36 rounded-lg" />
        </div>
      </header>

      <PageBody>
        <div className="space-y-6">
          <div className="rounded-xl border border-border bg-card p-5 shadow-panel sm:flex sm:items-center sm:justify-between sm:gap-6">
            <div className="space-y-2">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-72 max-w-full" />
            </div>
            <Skeleton className="mt-4 h-2 w-full rounded-full sm:mt-0 sm:w-64" />
          </div>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-2">
                  <Skeleton className="h-6 w-32" />
                  <Skeleton className="h-4 w-64 max-w-full" />
                </div>
                <Skeleton className="h-5 w-24 rounded-md" />
              </div>

              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-border bg-card p-5 shadow-panel"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex min-w-0 items-start gap-3">
                        <Skeleton className="size-10 shrink-0 rounded-lg" />
                        <div className="space-y-2">
                          <Skeleton className="h-5 w-48 max-w-full" />
                          <Skeleton className="h-4 w-40" />
                        </div>
                      </div>
                      <Skeleton className="h-2 w-32 shrink-0 rounded-full" />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <div className="rounded-xl border border-border bg-card p-6 shadow-panel">
              <div className="space-y-2 border-b border-border pb-4">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-4 w-56 max-w-full" />
              </div>
              <div className="space-y-4 pt-5">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-14" />
                  <Skeleton className="h-10 w-full rounded-lg" />
                  <Skeleton className="h-3 w-32" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-10 w-full rounded-lg" />
                </div>
                <Skeleton className="h-10 w-full rounded-lg" />
              </div>
            </div>
          </div>
        </div>
      </PageBody>
    </div>
  );
}
