import { PageBody } from "@/features/navigation/components/PageBody";

/** Matches the header, callout, and table footprint to avoid layout shift. */
export function TeamMembersSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="border-b border-border bg-surface">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 pt-5 pb-[21px] sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="min-w-0 space-y-2">
            <div className="h-3 w-44 animate-pulse rounded bg-border" />
            <div className="flex items-center gap-3">
              <div className="h-8 w-56 max-w-full animate-pulse rounded bg-border" />
              <div className="h-5 w-20 animate-pulse rounded-md bg-border" />
            </div>
            <div className="h-4 w-96 max-w-full animate-pulse rounded bg-border" />
          </div>
          <div className="flex gap-3">
            <div className="h-10 w-32 animate-pulse rounded-md bg-border" />
            <div className="h-10 w-36 animate-pulse rounded-md bg-border" />
          </div>
        </div>
      </div>

      <PageBody>
        <div className="space-y-6">
          <div className="h-[58px] animate-pulse rounded-xl border border-border bg-card" />

          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-panel">
            <div className="border-b border-border bg-background px-6 py-3">
              <div className="h-3 w-full max-w-md animate-pulse rounded bg-border" />
            </div>
            <div className="divide-y divide-border">
              {[0, 1, 2, 3, 4].map((row) => (
                <div key={row} className="flex items-center gap-3 px-6 py-4">
                  <div className="size-9 shrink-0 animate-pulse rounded-full bg-border" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="h-4 w-40 max-w-full animate-pulse rounded bg-border" />
                    <div className="h-3 w-52 max-w-full animate-pulse rounded bg-border" />
                  </div>
                  <div className="hidden h-5 w-16 animate-pulse rounded-md bg-border sm:block" />
                  <div className="hidden h-3 w-24 animate-pulse rounded bg-border lg:block" />
                  <div className="size-8 shrink-0 animate-pulse rounded-lg bg-border" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </PageBody>
    </div>
  );
}
