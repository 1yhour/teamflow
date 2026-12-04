import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireUser } from "@/features/auth/server";
import { TeamList } from "@/features/teams/components/TeamList";
import { getUserTeams } from "@/features/teams/server";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default function DashboardPage({
  searchParams,
}: PageProps<"/dashboard">) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent searchParams={searchParams} />
    </Suspense>
  );
}

interface DashboardContentProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function DashboardContent({ searchParams }: DashboardContentProps) {
  const user = await requireUser();
  const [teams, params] = await Promise.all([
    getUserTeams(user.id),
    searchParams,
  ]);
  const showCreatedMessage = params.created === "1";

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">Dashboard</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
            Welcome, {user.fullName}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-foreground-secondary">
            Teams bring your projects, tasks, and teammates together in one
            workspace.
          </p>
        </div>
        <Link href="/teams/new" className={buttonVariants()}>
          <Plus aria-hidden="true" />
          Create team
        </Link>
      </section>

      {showCreatedMessage ? (
        <div
          role="status"
          className="rounded-lg border border-success-border bg-success-soft px-4 py-3 text-sm leading-5 text-success"
        >
          <span className="font-medium">Team created.</span> You&apos;re the
          owner of the team below.
        </div>
      ) : null}

      <div className="grid gap-5 md:grid-cols-2">
        <Card>
          <CardHeader className="border-b">
            <CardTitle>Your teams</CardTitle>
            <CardDescription>Teams you own or belong to.</CardDescription>
            <CardAction>
              <Link
                href="/teams"
                className="text-sm font-medium text-indigo-600 transition hover:text-indigo-700"
              >
                View all
              </Link>
            </CardAction>
          </CardHeader>
          <CardContent>
            <TeamList teams={teams} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b">
            <CardTitle>Session</CardTitle>
            <CardDescription>
              You&apos;re signed in with Supabase Auth.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="space-y-4 text-sm">
              <div>
                <dt className="font-medium text-foreground-secondary">Name</dt>
                <dd className="mt-1 text-foreground">{user.fullName}</dd>
              </div>
              <div>
                <dt className="font-medium text-foreground-secondary">Email</dt>
                <dd className="mt-1 break-all text-foreground">{user.email}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-3">
          <div className="h-4 w-24 animate-pulse rounded bg-border" />
          <div className="h-9 w-80 max-w-full animate-pulse rounded-lg bg-border" />
          <div className="h-4 w-96 max-w-full animate-pulse rounded bg-border" />
        </div>
        <div className="h-10 w-32 animate-pulse rounded-md bg-border" />
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <div className="h-72 animate-pulse rounded-lg border border-border bg-card" />
        <div className="h-72 animate-pulse rounded-lg border border-border bg-card" />
      </div>
    </div>
  );
}
