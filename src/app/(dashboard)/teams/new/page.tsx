import type { Metadata } from "next";
import { Suspense } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireUser } from "@/features/auth/server";
import { PageBody } from "@/features/navigation/components/PageBody";
import { CreateTeamForm } from "@/features/teams/components/CreateTeamForm";

export const metadata: Metadata = {
  title: "Create team",
};

export default function NewTeamPage() {
  return (
    <PageBody size="narrow">
      <Suspense fallback={<CreateTeamSkeleton />}>
        <NewTeamContent />
      </Suspense>
    </PageBody>
  );
}

async function NewTeamContent() {
  await requireUser();

  return (
    <div className="max-w-3xl space-y-8">
      <section>
        <p className="text-sm font-medium text-primary">Teams</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
          Create a team
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-foreground-secondary">
          Teams keep projects, members, and tasks together. You&apos;ll be the
          owner of the team you create.
        </p>
      </section>

      <Card>
        <CardHeader className="border-b">
          <CardTitle>Team details</CardTitle>
          <CardDescription>Give your team a name to get started.</CardDescription>
        </CardHeader>
        <CardContent>
          <CreateTeamForm />
        </CardContent>
      </Card>
    </div>
  );
}

function CreateTeamSkeleton() {
  return (
    <div aria-hidden="true" className="max-w-3xl space-y-8">
      <div className="space-y-3">
        <div className="h-4 w-20 animate-pulse rounded bg-border" />
        <div className="h-9 w-64 max-w-full animate-pulse rounded-lg bg-border" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded bg-border" />
      </div>
      <div className="h-64 animate-pulse rounded-lg border border-border bg-card" />
    </div>
  );
}
