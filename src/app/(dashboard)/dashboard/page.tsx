import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";

import {
  DashboardErrorState,
  NoTeamsState,
  TeamCreatedNotice,
} from "@/features/dashboard/components/DashboardStates";
import { DashboardContent } from "@/features/dashboard/components/DashboardContent";
import { DashboardSkeleton } from "@/features/dashboard/components/DashboardSkeleton";
import { NewTaskButton } from "@/features/dashboard/components/NewTaskButton";
import { PageBody } from "@/features/navigation/components/PageBody";
import { PageHeader } from "@/features/navigation/components/PageHeader";
import { formatLongDate, getGreeting } from "@/lib/dates";
import { isDashboardMockState } from "@/lib/dashboard/mock";
import { getDashboardData } from "@/lib/dashboard/queries";
import type { DashboardMockState } from "@/lib/dashboard/types";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default function DashboardPage({
  searchParams,
}: PageProps<"/dashboard">) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardScreen searchParams={searchParams} />
    </Suspense>
  );
}

interface DashboardScreenProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function DashboardScreen({ searchParams }: DashboardScreenProps) {
  // The greeting and date depend on request time, so this boundary must be
  // dynamic under Cache Components.
  await connection();

  const params = await searchParams;
  const mock = getMockState(params.mock);
  const data = await getDashboardData({ mock });
  const showCreatedMessage = params.created === "1";

  const greeting = getGreeting();
  const breadcrumbs =
    data.teams.length > 0
      ? [{ label: data.teams[0].name }, { label: "Dashboard" }]
      : [{ label: "Dashboard" }];

  return (
    <>
      <PageHeader
        breadcrumbs={breadcrumbs}
        title={`Good ${greeting}, ${data.greetingName}`}
        description="Here's what's happening with your work today."
        meta={formatLongDate(data.today)}
        actions={<NewTaskButton />}
      />

      <PageBody>
        {data.error ? (
          <DashboardErrorState message={data.error} />
        ) : data.teams.length === 0 ? (
          <NoTeamsState />
        ) : (
          <div className="space-y-6">
            {showCreatedMessage ? <TeamCreatedNotice /> : null}
            <DashboardContent data={data} />
          </div>
        )}
      </PageBody>
    </>
  );
}

function getMockState(
  value: string | string[] | undefined,
): DashboardMockState | undefined {
  if (process.env.NODE_ENV === "production") {
    return undefined;
  }

  const raw = Array.isArray(value) ? value[0] : value;

  return isDashboardMockState(raw) ? raw : undefined;
}
