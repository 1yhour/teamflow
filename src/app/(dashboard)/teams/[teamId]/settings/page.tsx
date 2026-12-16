import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AlertCircle, ArrowLeft, LockKeyhole, UserPlus } from "lucide-react";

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
import { DeleteTeamControl } from "@/features/teams/components/DeleteTeamControl";
import { InviteMembersButton } from "@/features/teams/components/InviteMembersButton";
import { InviteMembersDialogProvider } from "@/features/teams/components/InviteMembersDialogProvider";
import { LeaveTeamControl } from "@/features/teams/components/LeaveTeamControl";
import { MembersLoadError } from "@/features/teams/components/MembersLoadError";
import { RetryButton } from "@/features/teams/components/RetryButton";
import { TeamMembersTable } from "@/features/teams/components/TeamMembersTable";
import { TransferOwnershipControl } from "@/features/teams/components/TransferOwnershipControl";
import { getTeamForUser, getTeamMembers } from "@/features/teams/server";

export const metadata: Metadata = {
  title: "Team settings",
};

export default function TeamSettingsPage({
  params,
}: PageProps<"/teams/[teamId]/settings">) {
  return (
    <PageBody size="narrow">
      <Suspense fallback={<TeamSettingsSkeleton />}>
        <TeamSettingsContent params={params} />
      </Suspense>
    </PageBody>
  );
}

async function TeamSettingsContent({
  params,
}: Pick<PageProps<"/teams/[teamId]/settings">, "params">) {
  const user = await requireUser();
  const { teamId } = await params;
  const { team, error } = await getTeamForUser(teamId, user.id);

  if (error) {
    return <TeamSettingsError teamId={teamId} message={error} />;
  }

  if (!team) {
    notFound();
  }

  const membersResult = await getTeamMembers(team.id);

  // The members query can fail while the membership row still loaded, so fall
  // back to the count from the team query. The database rule stays
  // authoritative either way.
  const members = membersResult.members;
  const memberCount = membersResult.error ? team.memberCount : members.length;
  const ownerCount = members.filter((member) => member.role === "owner").length;
  const isLastOwner =
    team.role === "owner" &&
    (membersResult.error ? team.memberCount <= 1 : ownerCount <= 1);

  return (
    <div className="max-w-3xl space-y-8">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">Teams</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
            Team settings
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-foreground-secondary">
            Manage how people join {team.name} and who is on the team.
          </p>
        </div>
        <Link
          href={`/teams/${team.id}`}
          className={buttonVariants({ variant: "outline" })}
        >
          <ArrowLeft aria-hidden="true" />
          Back to team
        </Link>
      </section>

      <div id="invite" className="scroll-mt-24">
        {team.role === "owner" ? (
          <InviteMembersDialogProvider teamId={team.id} teamName={team.name}>
            <Card>
              <CardHeader className="border-b">
                <CardTitle>Invite link</CardTitle>
                <CardDescription>
                  Share this link with people you want to join your team.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm leading-6 text-foreground-secondary">
                  Anyone with the link can join {team.name} as a Member.
                </p>
                <InviteMembersButton className="h-9 shrink-0">
                  <UserPlus aria-hidden="true" className="size-[18px]" />
                  Invite Members
                </InviteMembersButton>
              </CardContent>
            </Card>
          </InviteMembersDialogProvider>
        ) : (
          <Card>
            <CardContent className="flex items-start gap-3 py-6">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-muted text-foreground-strong-secondary">
                <LockKeyhole aria-hidden="true" className="size-5" />
              </span>
              <div>
                <h2 className="text-base font-semibold text-foreground">
                  Owner access required
                </h2>
                <p className="mt-1 text-sm leading-6 text-foreground-secondary">
                  Only the team owner can view or share the invite link.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <section aria-labelledby="members-heading" className="space-y-4">
        <div>
          <h2
            id="members-heading"
            className="text-lg font-semibold tracking-tight text-foreground"
          >
            Members
          </h2>
          <p className="mt-1 text-sm leading-6 text-foreground-secondary">
            {team.role === "owner"
              ? "Change roles or remove people from the team."
              : "See who is on the team."}
          </p>
        </div>

        {membersResult.error ? (
          <MembersLoadError message={membersResult.error} />
        ) : (
          <TeamMembersTable
            teamId={team.id}
            teamName={team.name}
            members={membersResult.members}
            currentUserId={user.id}
            viewerRole={team.role}
            showActions={team.role === "owner"}
            actionMode="manage"
          />
        )}
      </section>

      {team.role === "owner" && !membersResult.error ? (
        <section aria-labelledby="ownership-heading" className="space-y-4">
          <div>
            <h2
              id="ownership-heading"
              className="text-lg font-semibold tracking-tight text-foreground"
            >
              Ownership
            </h2>
            <p className="mt-1 text-sm leading-6 text-foreground-secondary">
              Hand the team to another member. They become the Owner and you
              become a Member.
            </p>
          </div>

          <div className="flex flex-col gap-4 rounded-xl border border-border bg-card px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h3 className="text-sm leading-5 font-medium text-foreground">
                Transfer ownership
              </h3>
              <p className="mt-1 text-sm leading-5 text-foreground-secondary">
                Choose who should own {team.name}. Your Owner permissions end
                immediately.
              </p>
            </div>
            <TransferOwnershipControl
              teamId={team.id}
              teamName={team.name}
              members={members}
              currentUserId={user.id}
            />
          </div>
        </section>
      ) : null}

      <section aria-labelledby="danger-heading" className="space-y-4">
        <div>
          <h2
            id="danger-heading"
            className="text-lg font-semibold tracking-tight text-foreground"
          >
            Danger zone
          </h2>
          <p className="mt-1 text-sm leading-6 text-foreground-secondary">
            Leaving or deleting a team takes effect immediately.
          </p>
        </div>

        <div className="divide-y divide-border rounded-xl border border-border bg-card">
          <div className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h3 className="text-sm leading-5 font-medium text-foreground">
                Leave team
              </h3>
              <p className="mt-1 text-sm leading-5 text-foreground-secondary">
                {memberCount <= 1
                  ? "You're the only member. Delete the team to remove it."
                  : "You'll lose access to its projects and tasks, and need a new invite link to rejoin."}
              </p>
            </div>
            <LeaveTeamControl
              teamId={team.id}
              teamName={team.name}
              isLastOwner={isLastOwner}
              memberCount={memberCount}
            />
          </div>

          {team.role === "owner" ? (
            <div className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h3 className="text-sm leading-5 font-medium text-foreground">
                  Delete team
                </h3>
                <p className="mt-1 text-sm leading-5 text-foreground-secondary">
                  Permanently delete {team.name} for everyone on it. This cannot
                  be undone.
                </p>
              </div>
              <DeleteTeamControl teamId={team.id} teamName={team.name} />
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}

function TeamSettingsError({
  teamId,
  message,
}: {
  teamId: string;
  message: string;
}) {
  return (
    <div className="max-w-3xl space-y-6">
      <section>
        <p className="text-sm font-medium text-primary">Teams</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
          We couldn&apos;t load team settings
        </h1>
        <p className="mt-2 text-sm leading-6 text-foreground-secondary">
          Try loading the page again, or go back to the team.
        </p>
      </section>

      <Card>
        <CardContent className="space-y-4">
          <Alert variant="destructive">
            <AlertCircle aria-hidden="true" />
            <AlertTitle>Couldn&apos;t load settings</AlertTitle>
            <AlertDescription>{message}</AlertDescription>
          </Alert>
          <div className="flex flex-wrap gap-3">
            <RetryButton />
            <Link
              href={`/teams/${teamId}`}
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              Back to team
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function TeamSettingsSkeleton() {
  return (
    <div aria-hidden="true" className="max-w-3xl space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-3">
          <div className="h-4 w-16 animate-pulse rounded bg-border" />
          <div className="h-9 w-56 max-w-full animate-pulse rounded-lg bg-border" />
          <div className="h-4 w-80 max-w-full animate-pulse rounded bg-border" />
        </div>
        <div className="h-10 w-32 animate-pulse rounded-md bg-border" />
      </div>
      <div className="h-56 animate-pulse rounded-lg border border-border bg-card" />
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="h-5 w-24 animate-pulse rounded bg-border" />
          <div className="h-4 w-64 max-w-full animate-pulse rounded bg-border" />
        </div>
        <div className="h-64 animate-pulse rounded-lg border border-border bg-card" />
      </div>
    </div>
  );
}
