import { AlertCircle } from "lucide-react";

import { UserAvatar } from "@/components/shared/UserAvatar";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getTeamMembers } from "@/features/teams/server";

import { RetryButton } from "./RetryButton";
import { TeamMemberActions } from "./TeamMemberActions";
import { TeamRoleBadge } from "./TeamRoleBadge";

const JOINED_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

interface TeamMembersCardProps {
  teamId: string;
  teamName: string;
  currentUserId: string;
  isOwner: boolean;
}

export async function TeamMembersCard({
  teamId,
  teamName,
  currentUserId,
  isOwner,
}: TeamMembersCardProps) {
  const result = await getTeamMembers(teamId);

  if (result.error) {
    return (
      <Card>
        <CardHeader className="border-b">
          <CardTitle>Members</CardTitle>
          <CardDescription>People with access to {teamName}.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert variant="destructive">
            <AlertCircle aria-hidden="true" />
            <AlertTitle>Couldn&apos;t load members</AlertTitle>
            <AlertDescription>{result.error}</AlertDescription>
          </Alert>
          <RetryButton />
        </CardContent>
      </Card>
    );
  }

  const ownerCount = result.members.filter(
    (member) => member.role === "owner",
  ).length;

  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>Members</CardTitle>
        <CardDescription>People with access to {teamName}.</CardDescription>
      </CardHeader>
      <CardContent className="px-0">
        {result.members.length === 0 ? (
          <p className="px-4 py-6 text-sm text-foreground-secondary sm:px-6">
            No members found.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {result.members.map((member) => {
              const isSelf = member.userId === currentUserId;
              const isLastOwner =
                member.role === "owner" && ownerCount === 1;

              return (
                <li
                  key={member.userId}
                  className="flex flex-col gap-3 px-4 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <UserAvatar
                      name={member.displayName}
                      src={member.avatarUrl}
                      seed={member.userId}
                      size={40}
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-medium text-foreground">
                          {member.displayName}
                        </p>
                        {isSelf ? (
                          <span className="rounded-full bg-surface-muted px-2 py-0.5 text-xs font-medium text-foreground-strong-secondary">
                            You
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 text-xs text-foreground-secondary">
                        Joined{" "}
                        <time dateTime={member.joinedAt}>
                          {JOINED_DATE_FORMATTER.format(
                            new Date(member.joinedAt),
                          )}
                        </time>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pl-[3.25rem] sm:shrink-0 sm:pl-0">
                    <TeamRoleBadge role={member.role} />
                    {isOwner ? (
                      <TeamMemberActions
                        teamId={teamId}
                        teamName={teamName}
                        member={member}
                        isSelf={isSelf}
                        isLastOwner={isLastOwner}
                      />
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
      <p className="border-t border-border px-4 py-3 text-xs leading-5 text-foreground-secondary sm:px-6">
        {isOwner
          ? "A team must always keep at least one owner. You cannot demote or remove the last one."
          : "Only team owners can change roles or remove members."}
      </p>
    </Card>
  );
}
