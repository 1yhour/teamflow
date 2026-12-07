import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AlertCircle, Plus, Settings } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireUser } from "@/features/auth/server";
import { PageBody } from "@/features/navigation/components/PageBody";
import { CreateTeamButton } from "@/features/teams/components/CreateTeamButton";
import { RetryButton } from "@/features/teams/components/RetryButton";
import { TeamRoleBadge } from "@/features/teams/components/TeamRoleBadge";
import { getTeamForUser } from "@/features/teams/server";

export const metadata: Metadata = {
  title: "Team",
};

const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
});

export default function TeamPage({ params }: PageProps<"/teams/[teamId]">) {
  return (
    <PageBody>
      <Suspense fallback={<TeamSkeleton />}>
        <TeamContent params={params} />
      </Suspense>
    </PageBody>
  );
}

async function TeamContent({
  params,
}: Pick<PageProps<"/teams/[teamId]">, "params">) {
  const user = await requireUser();
  const { teamId } = await params;
  const { team, error } = await getTeamForUser(teamId, user.id);

  if (error) {
    return <TeamError message={error} />;
  }

  if (!team) {
    notFound();
  }

  const roleLabel = team.role === "owner" ? "an owner" : "a member";

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">Team</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-semibold tracking-tight text-foreground">
              {team.name}
            </h1>
            <TeamRoleBadge role={team.role} />
          </div>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-foreground-secondary">
            You&apos;re {roleLabel} of this team. Joined{" "}
            {DATE_FORMATTER.format(new Date(team.joinedAt))}.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/teams"
            className={buttonVariants({ variant: "outline" })}
          >
            All teams
          </Link>
          <Link
            href={`/teams/${team.id}/settings`}
            className={buttonVariants({ variant: "outline" })}
          >
            <Settings aria-hidden="true" />
            Team settings
          </Link>
          <CreateTeamButton>
            <Plus aria-hidden="true" />
            New team
          </CreateTeamButton>
        </div>
      </section>

      <div className="grid gap-5 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader className="border-b">
            <CardTitle>Team workspace</CardTitle>
            <CardDescription>
              Projects and tasks for {team.name} will appear here.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border border-dashed border-border bg-muted/40 px-6 py-10 text-center">
              <h2 className="text-base font-semibold text-foreground">
                Workspace coming soon
              </h2>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-foreground-secondary">
                This team is set up and ready. Projects, tasks, and comments
                are the next part of TeamFlow.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b">
            <CardTitle>Details</CardTitle>
            <CardDescription>Your membership in this team.</CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="space-y-4 text-sm">
              <div>
                <dt className="font-medium text-foreground-secondary">
                  Your role
                </dt>
                <dd className="mt-1">
                  <TeamRoleBadge role={team.role} />
                </dd>
              </div>
              <div>
                <dt className="font-medium text-foreground-secondary">
                  Created
                </dt>
                <dd className="mt-1 text-foreground">
                  {DATE_FORMATTER.format(new Date(team.createdAt))}
                </dd>
              </div>
              <div>
                <dt className="font-medium text-foreground-secondary">
                  Joined
                </dt>
                <dd className="mt-1 text-foreground">
                  {DATE_FORMATTER.format(new Date(team.joinedAt))}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function TeamError({ message }: { message: string }) {
  return (
    <div className="max-w-3xl space-y-6">
      <section>
        <p className="text-sm font-medium text-primary">Team</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
          We couldn&apos;t open this team
        </h1>
        <p className="mt-2 text-sm leading-6 text-foreground-secondary">
          The team may still be available. Try loading it again.
        </p>
      </section>

      <Card>
        <CardContent className="space-y-4">
          <Alert variant="destructive">
            <AlertCircle aria-hidden="true" />
            <AlertTitle>Couldn&apos;t load team</AlertTitle>
            <AlertDescription>{message}</AlertDescription>
          </Alert>
          <div className="flex flex-wrap gap-3">
            <RetryButton />
            <Link
              href="/teams"
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              Back to teams
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function TeamSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-3">
          <div className="h-4 w-14 animate-pulse rounded bg-border" />
          <div className="h-9 w-64 max-w-full animate-pulse rounded-lg bg-border" />
          <div className="h-4 w-80 max-w-full animate-pulse rounded bg-border" />
        </div>
        <div className="flex gap-3">
          <div className="h-10 w-24 animate-pulse rounded-md bg-border" />
          <div className="h-10 w-28 animate-pulse rounded-md bg-border" />
        </div>
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        <div className="h-72 animate-pulse rounded-lg border border-border bg-card md:col-span-2" />
        <div className="h-72 animate-pulse rounded-lg border border-border bg-card" />
      </div>
    </div>
  );
}
