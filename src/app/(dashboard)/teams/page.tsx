import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AlertCircle, Plus, Users } from "lucide-react";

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
import { RetryButton } from "@/features/teams/components/RetryButton";
import { TeamList } from "@/features/teams/components/TeamList";
import { getUserTeamsResult } from "@/features/teams/server";

export const metadata: Metadata = {
  title: "Teams",
};

export default function TeamsPage() {
  return (
    <PageBody>
      <Suspense fallback={<TeamsSkeleton />}>
        <TeamsContent />
      </Suspense>
    </PageBody>
  );
}

async function TeamsContent() {
  const user = await requireUser();
  const { teams, error } = await getUserTeamsResult(user.id);

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">Teams</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
            Your teams
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-foreground-secondary">
            Open a team to see its workspace, or create a new team to start
            collaborating.
          </p>
        </div>
        <Link href="/teams/new" className={buttonVariants()}>
          <Plus aria-hidden="true" />
          New team
        </Link>
      </section>

      {error ? (
        <Card>
          <CardContent className="space-y-4">
            <Alert variant="destructive">
              <AlertCircle aria-hidden="true" />
              <AlertTitle>Couldn&apos;t load teams</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
            <RetryButton />
          </CardContent>
        </Card>
      ) : teams.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-primary-soft text-primary">
              <Users aria-hidden="true" className="size-6" />
            </span>
            <div className="space-y-1">
              <h2 className="text-lg font-semibold tracking-tight text-foreground">
                You are not in a team yet
              </h2>
              <p className="max-w-sm text-sm leading-6 text-foreground-secondary">
                Create your first team to start organizing projects and
                inviting teammates.
              </p>
            </div>
            <Link href="/teams/new" className={buttonVariants()}>
              <Plus aria-hidden="true" />
              New team
            </Link>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader className="border-b">
            <CardTitle>All teams</CardTitle>
            <CardDescription>
              You belong to {teams.length} {teams.length === 1 ? "team" : "teams"}.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <TeamList teams={teams} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function TeamsSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-3">
          <div className="h-4 w-16 animate-pulse rounded bg-border" />
          <div className="h-9 w-56 max-w-full animate-pulse rounded-lg bg-border" />
          <div className="h-4 w-96 max-w-full animate-pulse rounded bg-border" />
        </div>
        <div className="h-10 w-28 animate-pulse rounded-md bg-border" />
      </div>
      <div className="h-64 animate-pulse rounded-lg border border-border bg-card" />
    </div>
  );
}
