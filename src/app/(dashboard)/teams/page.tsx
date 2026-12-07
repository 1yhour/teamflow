import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/features/auth/server";
import { PageBody } from "@/features/navigation/components/PageBody";
import { PageHeader } from "@/features/navigation/components/PageHeader";
import { MyTeamsSkeleton } from "@/features/teams/components/MyTeamsSkeleton";
import {
  MyTeamsEmptyState,
  MyTeamsErrorState,
} from "@/features/teams/components/MyTeamsStates";
import { TeamGrid } from "@/features/teams/components/TeamGrid";
import { isMyTeamsMockState } from "@/features/teams/mock";
import { getMyTeamsResult } from "@/features/teams/queries";
import type { MyTeamsMockState } from "@/features/teams/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "My Teams",
};

export default function MyTeamsPage({ searchParams }: PageProps<"/teams">) {
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Workspace" }, { label: "My Teams" }]}
        title="My Teams"
        description="Manage your teams and collaborate with classmates."
        actions={
          <Link
            href="/teams/new"
            className={cn(
              buttonVariants({ className: "h-9 rounded-lg px-4" }),
              "[&_svg]:size-[18px]",
            )}
          >
            <Plus aria-hidden="true" />
            Create Team
          </Link>
        }
      />

      <PageBody>
        <Suspense fallback={<MyTeamsSkeleton />}>
          <MyTeamsContent searchParams={searchParams} />
        </Suspense>
      </PageBody>
    </>
  );
}

interface MyTeamsContentProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function MyTeamsContent({ searchParams }: MyTeamsContentProps) {
  const user = await requireUser();
  const params = await searchParams;
  const mock = getMockState(params.mock);
  const data = await getMyTeamsResult({ userId: user.id, mock });

  if (data.error) {
    return <MyTeamsErrorState message={data.error} />;
  }

  if (data.teams.length === 0) {
    return <MyTeamsEmptyState />;
  }

  return (
    <TeamGrid teams={data.teams} activeTeamId={data.activeTeamId} />
  );
}

function getMockState(
  value: string | string[] | undefined,
): MyTeamsMockState | undefined {
  if (process.env.NODE_ENV === "production") {
    return undefined;
  }

  const raw = Array.isArray(value) ? value[0] : value;

  return isMyTeamsMockState(raw) ? raw : undefined;
}
