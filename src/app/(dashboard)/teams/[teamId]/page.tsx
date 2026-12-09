import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AlertCircle, Settings, UserPlus, Users } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/features/auth/server";
import { PageBody } from "@/features/navigation/components/PageBody";
import { PageHeader } from "@/features/navigation/components/PageHeader";
import { InviteMembersButton } from "@/features/teams/components/InviteMembersButton";
import { InviteMembersDialogProvider } from "@/features/teams/components/InviteMembersDialogProvider";
import { RetryButton } from "@/features/teams/components/RetryButton";
import { TeamMembersCallout } from "@/features/teams/components/TeamMembersCallout";
import { TeamMembersSkeleton } from "@/features/teams/components/TeamMembersSkeleton";
import { TeamMembersTable } from "@/features/teams/components/TeamMembersTable";
import {
  createTeamMembersMock,
  isInviteMembersMockState,
  isTeamMembersMockState,
} from "@/features/teams/mock";
import { getTeamForUser, getTeamMembers } from "@/features/teams/server";
import type {
  InviteMembersMockState,
  TeamDetail,
  TeamMemberSummary,
} from "@/features/teams/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Team Members",
};

export default function TeamMembersPage({
  params,
  searchParams,
}: PageProps<"/teams/[teamId]">) {
  return (
    <Suspense fallback={<TeamMembersSkeleton />}>
      <TeamMembersContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function TeamMembersContent({
  params,
  searchParams,
}: Pick<PageProps<"/teams/[teamId]">, "params" | "searchParams">) {
  const { teamId } = await params;
  const search = await searchParams;
  const mockState =
    process.env.NODE_ENV === "production"
      ? undefined
      : typeof search.mock === "string"
        ? search.mock
        : undefined;
  const inviteMockState =
    process.env.NODE_ENV === "production"
      ? undefined
      : typeof search.mockInvite === "string"
        ? search.mockInvite
        : undefined;
  const inviteMock = isInviteMembersMockState(inviteMockState)
    ? inviteMockState
    : undefined;

  if (isTeamMembersMockState(mockState)) {
    if (mockState === "loading") {
      // Keep the skeleton on screen long enough to inspect it.
      await new Promise((resolve) => setTimeout(resolve, 1_200));
      return <TeamMembersSkeleton />;
    }

    if (mockState === "error") {
      return (
        <TeamMembersErrorPage
          teamId={teamId}
          message="We couldn't load the members. Check your connection and try again."
        />
      );
    }

    const mock = createTeamMembersMock(mockState);

    return (
      <TeamMembersView
        team={{ ...mock.team, id: teamId }}
        members={mock.members}
        currentUserId={mock.viewerId}
        inviteMock={inviteMock}
      />
    );
  }

  const user = await requireUser();
  const { team, error } = await getTeamForUser(teamId, user.id);

  if (error) {
    return <TeamMembersErrorPage teamId={teamId} message={error} />;
  }

  if (!team) {
    notFound();
  }

  const membersResult = await getTeamMembers(team.id);

  return (
    <TeamMembersView
      team={team}
      members={membersResult.members}
      currentUserId={user.id}
      membersError={membersResult.error}
      inviteMock={inviteMock}
    />
  );
}

function TeamMembersView({
  team,
  members,
  currentUserId,
  membersError = null,
  inviteMock,
}: {
  team: TeamDetail;
  members: TeamMemberSummary[];
  currentUserId: string;
  membersError?: string | null;
  inviteMock?: InviteMembersMockState;
}) {
  const isOwner = team.role === "owner";
  const memberCount = membersError ? team.memberCount : members.length;
  const countLabel = `${memberCount} member${memberCount === 1 ? "" : "s"}`;
  const description = team.description
    ? `${team.description} · Manage team roles and invitations.`
    : "Manage team roles and invitations.";

  return (
    <InviteMembersDialogProvider
      teamId={team.id}
      teamName={team.name}
      mock={inviteMock}
    >
      <PageHeader
        breadcrumbs={[
          { label: team.name, href: `/teams/${team.id}` },
          { label: "Team Members" },
        ]}
        title={team.name}
        titleAccessory={
          <Badge
            variant="primary"
            className="h-5 shrink-0 rounded-md px-2 text-xs leading-4 font-medium tracking-[0.1px]"
          >
            {countLabel}
          </Badge>
        }
        description={description}
        actions={
          isOwner ? (
            <>
              <Link
                href={`/teams/${team.id}/settings`}
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "h-[38px]",
                )}
              >
                <Settings aria-hidden="true" className="size-[18px]" />
                Team settings
              </Link>
              <InviteMembersButton className="h-9">
                <UserPlus aria-hidden="true" className="size-[18px]" />
                Invite Members
              </InviteMembersButton>
            </>
          ) : undefined
        }
      />

      <PageBody>
        <div className="space-y-6">
          <TeamMembersCallout role={team.role} />

          {isOwner && !membersError && members.length === 1 ? (
            <SoloOwnerHint teamName={team.name} />
          ) : null}

          {membersError ? (
            <MembersLoadError message={membersError} />
          ) : (
            <TeamMembersTable
              teamId={team.id}
              teamName={team.name}
              members={members}
              currentUserId={currentUserId}
              viewerRole={team.role}
            />
          )}
        </div>
      </PageBody>
    </InviteMembersDialogProvider>
  );
}

function SoloOwnerHint({ teamName }: { teamName: string }) {
  return (
    <section
      aria-labelledby="solo-owner-heading"
      className="flex flex-col gap-4 rounded-xl border border-dashed border-border bg-card px-6 py-5 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-strong">
          <Users aria-hidden="true" className="size-[18px]" />
        </span>
        <div>
          <h2
            id="solo-owner-heading"
            className="text-sm font-medium text-foreground"
          >
            Invite classmates to get started
          </h2>
          <p className="mt-1 text-sm leading-5 text-foreground-secondary">
            You&apos;re the only member of {teamName} so far. Share an invite
            link to bring your team in.
          </p>
        </div>
      </div>
      <InviteMembersButton variant="outline" size="sm">
        <UserPlus aria-hidden="true" />
        Invite members
      </InviteMembersButton>
    </section>
  );
}

function MembersLoadError({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <Alert variant="destructive">
        <AlertCircle aria-hidden="true" />
        <AlertTitle>Couldn&apos;t load members</AlertTitle>
        <AlertDescription>{message}</AlertDescription>
      </Alert>
      <div className="mt-4">
        <RetryButton />
      </div>
    </div>
  );
}

function TeamMembersErrorPage({
  teamId,
  message,
}: {
  teamId: string;
  message: string;
}) {
  return (
    <PageBody size="narrow">
      <div className="max-w-3xl space-y-6">
        <section>
          <p className="text-body-tight text-foreground-secondary">
            Team Members
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-[-0.4px] text-foreground">
            We couldn&apos;t load this team
          </h1>
          <p className="mt-2 text-sm leading-5 text-foreground-secondary">
            The team may still be available. Try loading it again.
          </p>
        </section>

        <div className="rounded-xl border border-border bg-card p-6">
          <Alert variant="destructive">
            <AlertCircle aria-hidden="true" />
            <AlertTitle>Couldn&apos;t load team members</AlertTitle>
            <AlertDescription>{message}</AlertDescription>
          </Alert>
          <div className="mt-4 flex flex-wrap gap-3">
            <RetryButton />
            <Link
              href="/teams"
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              Back to teams
            </Link>
          </div>
        </div>

        <p className="text-xs leading-5 text-foreground-secondary">
          Team ID: <span className="font-mono">{teamId}</span>
        </p>
      </div>
    </PageBody>
  );
}
