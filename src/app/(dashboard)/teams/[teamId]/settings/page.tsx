import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AlertCircle, ArrowLeft, LockKeyhole } from "lucide-react";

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
import { InviteLink } from "@/features/teams/components/InviteLink";
import { ResetInviteLinkButton } from "@/features/teams/components/ResetInviteLinkButton";
import { RetryButton } from "@/features/teams/components/RetryButton";
import { TeamMembersCard } from "@/features/teams/components/TeamMembersCard";
import { getTeamForUser, getTeamInviteForOwner } from "@/features/teams/server";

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

  return (
    <div className="max-w-3xl space-y-8">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">Teams</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
            Team settings
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-foreground-secondary">
            Manage how people join {team.name}.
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

      {team.role === "owner" ? (
        <OwnerInviteCard teamId={team.id} userId={user.id} />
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

      <Suspense fallback={<TeamMembersSkeleton />}>
        <TeamMembersCard
          teamId={team.id}
          teamName={team.name}
          currentUserId={user.id}
          isOwner={team.role === "owner"}
        />
      </Suspense>
    </div>
  );
}

async function OwnerInviteCard({
  teamId,
  userId,
}: {
  teamId: string;
  userId: string;
}) {
  const invite = await getTeamInviteForOwner(teamId, userId);

  if (invite.error || !invite.inviteCode) {
    return (
      <Card>
        <CardContent className="space-y-4">
          <Alert variant="destructive">
            <AlertCircle aria-hidden="true" />
            <AlertTitle>Couldn&apos;t load invite link</AlertTitle>
            <AlertDescription>
              {invite.error ??
                "We couldn't find the invite link for this team."}
            </AlertDescription>
          </Alert>
          <RetryButton />
        </CardContent>
      </Card>
    );
  }

  const requestHeaders = await headers();
  const origin = getRequestOrigin(requestHeaders);
  const inviteUrl = `${origin}/join/${invite.inviteCode}`;

  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>Invite link</CardTitle>
        <CardDescription>
          Share this link with people you want to join your team.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <InviteLink url={inviteUrl} />
        <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-sm font-medium text-foreground">
              Reset invite link
            </h2>
            <p className="mt-1 text-xs leading-5 text-foreground-secondary">
              Generate a new link and immediately invalidate the current one.
            </p>
          </div>
          <div className="sm:shrink-0">
            <ResetInviteLinkButton teamId={teamId} />
          </div>
        </div>
      </CardContent>
    </Card>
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

function getRequestOrigin(requestHeaders: {
  get(name: string): string | null;
}): string {
  const forwardedHost = requestHeaders.get("x-forwarded-host");
  const host =
    forwardedHost?.split(",")[0]?.trim() ||
    requestHeaders.get("host") ||
    "localhost:3000";
  const forwardedProtocol = requestHeaders
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim();
  const protocol =
    forwardedProtocol ||
    (process.env.NODE_ENV === "production" ? "https" : "http");

  return `${protocol}://${host}`;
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
    </div>
  );
}

function TeamMembersSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="space-y-4 rounded-lg border border-border bg-card p-4"
    >
      <div className="space-y-2">
        <div className="h-6 w-24 animate-pulse rounded bg-border" />
        <div className="h-4 w-56 max-w-full animate-pulse rounded bg-border" />
      </div>
      <div className="space-y-4 border-t border-border pt-4">
        {[0, 1, 2].map((row) => (
          <div key={row} className="flex items-center gap-3">
            <div className="size-10 animate-pulse rounded-full bg-border" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-40 max-w-full animate-pulse rounded bg-border" />
              <div className="h-3 w-28 animate-pulse rounded bg-border" />
            </div>
            <div className="h-6 w-16 animate-pulse rounded-full bg-border" />
          </div>
        ))}
      </div>
    </div>
  );
}
