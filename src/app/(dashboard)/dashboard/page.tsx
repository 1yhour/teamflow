import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { UserPlus } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/features/auth/server";
import { CurrentTeam } from "@/features/dashboard/components/CurrentTeam";
import { NewTaskButton } from "@/features/dashboard/components/NewTaskButton";
import { StatCards } from "@/features/dashboard/components/StatCards";
import { UpcomingMilestones } from "@/features/dashboard/components/UpcomingMilestones";
import { MOCK_DASHBOARD } from "@/features/dashboard/data/mock";
import { PageBody } from "@/features/navigation/components/PageBody";
import { PageHeader } from "@/features/navigation/components/PageHeader";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default function DashboardPage({
  searchParams,
}: PageProps<"/dashboard">) {
  return (
    <>
      <PageHeader
        // TODO(dashboard): swap the mock team name for the signed-in user's
        // active team once projects/tasks replace the mock data.
        breadcrumbs={[
          { label: MOCK_DASHBOARD.teamName },
          { label: "Dashboard" },
        ]}
        title="Dashboard"
        actions={
          <>
            <Link
              href="/teams"
              className={buttonVariants({ variant: "outline" })}
            >
              <UserPlus aria-hidden="true" />
              Invite member
            </Link>
            <NewTaskButton />
          </>
        }
      />

      <PageBody>
        <Suspense fallback={<DashboardSkeleton />}>
          <DashboardContent searchParams={searchParams} />
        </Suspense>
      </PageBody>
    </>
  );
}

interface DashboardContentProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function DashboardContent({ searchParams }: DashboardContentProps) {
  await requireUser();

  const params = await searchParams;
  const showCreatedMessage = params.created === "1";
  const { stats, milestones, members, sprint } = MOCK_DASHBOARD;

  return (
    <div className="space-y-6">
      {showCreatedMessage ? (
        <div
          role="status"
          className="rounded-lg border border-success-border bg-success-soft px-4 py-3 text-sm leading-5 text-success"
        >
          <span className="font-medium">Team created.</span> You&apos;re the
          owner — invite teammates from the team settings.
        </div>
      ) : null}

      <StatCards stats={stats} />

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <UpcomingMilestones milestones={milestones} sprint={sprint} />
        </div>
        <CurrentTeam members={members} />
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-[104px] animate-pulse rounded-xl border border-border bg-card"
          />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="h-[320px] animate-pulse rounded-xl border border-border bg-card xl:col-span-2" />
        <div className="h-[320px] animate-pulse rounded-xl border border-border bg-card" />
      </div>
    </div>
  );
}
