import { Users } from "lucide-react";

import { UserAvatar } from "@/components/shared/UserAvatar";

import type { TeamMemberSummary, TeamRole } from "../types";
import { TeamMemberActions } from "./TeamMemberActions";
import { TeamRoleBadge } from "./TeamRoleBadge";

const JOINED_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

interface TeamMembersTableProps {
  teamId: string;
  teamName: string;
  members: TeamMemberSummary[];
  currentUserId: string;
  viewerRole: TeamRole;
  /** Hide the actions column entirely for read-only viewers. */
  showActions?: boolean;
  /** `manage` exposes owner actions; `leave` exposes only the viewer's own leave action. */
  actionMode?: "manage" | "leave";
}

function memberName(member: TeamMemberSummary, isSelf: boolean): string {
  return isSelf ? `${member.displayName} (You)` : member.displayName;
}

function MemberAvatar({
  member,
  size,
}: {
  member: TeamMemberSummary;
  size: 36;
}) {
  return (
    <UserAvatar
      name={member.displayName}
      src={member.avatarUrl}
      seed={member.userId}
      size={size}
      variant="soft"
      tone={member.role === "owner" ? "primary" : "neutral"}
      initialsClassName="font-medium"
      className={member.role === "member" ? "text-foreground" : undefined}
    />
  );
}

export function TeamMembersTable({
  teamId,
  teamName,
  members,
  currentUserId,
  viewerRole,
  showActions = true,
  actionMode = "leave",
}: TeamMembersTableProps) {
  if (members.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card px-6 py-12 text-center">
        <span className="mx-auto flex size-10 items-center justify-center rounded-full bg-surface-muted text-foreground-strong-secondary">
          <Users aria-hidden="true" className="size-5" />
        </span>
        <h2 className="mt-3 text-base font-semibold text-foreground">
          No members yet
        </h2>
        <p className="mt-1 text-sm text-foreground-secondary">
          Invite people to start collaborating with {teamName}.
        </p>
      </div>
    );
  }

  const ownerCount = members.filter((member) => member.role === "owner").length;

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-stat">
      <table className="hidden w-full table-fixed md:table">
        <caption className="sr-only">Members of {teamName}</caption>
        <colgroup>
          {showActions ? (
            <>
              <col className="w-[41.666%]" />
              <col className="w-[25%]" />
              <col className="w-[25%]" />
              <col className="w-[8.334%]" />
            </>
          ) : (
            <>
              <col className="w-[50%]" />
              <col className="w-[25%]" />
              <col className="w-[25%]" />
            </>
          )}
        </colgroup>
        <thead>
          <tr className="border-b border-border bg-background">
            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-medium tracking-[0.1px] text-foreground-secondary lg:px-6"
            >
              Member
            </th>
            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-medium tracking-[0.1px] text-foreground-secondary lg:px-6"
            >
              Role
            </th>
            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-medium tracking-[0.1px] text-foreground-secondary lg:px-6"
            >
              Joined
            </th>
            {showActions ? (
              <th
                scope="col"
                className="px-3 py-3 text-right text-xs font-medium tracking-[0.1px] text-foreground-secondary lg:px-6"
              >
                Actions
              </th>
            ) : null}
          </tr>
        </thead>
        <tbody>
          {members.map((member) => {
            const isSelf = member.userId === currentUserId;

            return (
              <tr
                key={member.userId}
                className="border-b border-border last:border-b-0"
              >
                <td className="px-4 py-4 lg:px-6">
                  <div className="flex min-w-0 items-center gap-3">
                    <MemberAvatar member={member} size={36} />
                    <div className="min-w-0">
                      <p
                        className="truncate text-sm leading-5 font-semibold text-foreground"
                        title={memberName(member, isSelf)}
                      >
                        {memberName(member, isSelf)}
                      </p>
                      <p
                        className="truncate text-body-tight text-foreground-secondary"
                        title={member.email ?? undefined}
                      >
                        {member.email ?? "No email"}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4 lg:px-6">
                  <TeamRoleBadge role={member.role} />
                </td>
                <td className="px-4 py-4 text-body-tight text-foreground-secondary lg:px-6">
                  <time dateTime={member.joinedAt}>
                    {JOINED_DATE_FORMATTER.format(new Date(member.joinedAt))}
                  </time>
                </td>
                {showActions ? (
                  <td className="px-3 py-4 lg:px-6">
                    <div className="flex justify-end">
                      <TeamMemberActions
                        teamId={teamId}
                        teamName={teamName}
                        member={member}
                        isSelf={isSelf}
                        viewerRole={viewerRole}
                        ownerCount={ownerCount}
                        mode={actionMode}
                      />
                    </div>
                  </td>
                ) : null}
              </tr>
            );
          })}
        </tbody>
      </table>

      <ul className="divide-y divide-border md:hidden">
        {members.map((member) => {
          const isSelf = member.userId === currentUserId;

          return (
            <li key={member.userId} className="flex items-start gap-3 px-4 py-4">
              <MemberAvatar member={member} size={36} />
              <div className="min-w-0 flex-1">
                <p
                  className="truncate text-sm leading-5 font-semibold text-foreground"
                  title={memberName(member, isSelf)}
                >
                  {memberName(member, isSelf)}
                </p>
                <p
                  className="truncate text-body-tight text-foreground-secondary"
                  title={member.email ?? undefined}
                >
                  {member.email ?? "No email"}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <TeamRoleBadge role={member.role} />
                  <span className="text-xs text-foreground-secondary">
                    Joined{" "}
                    <time dateTime={member.joinedAt}>
                      {JOINED_DATE_FORMATTER.format(
                        new Date(member.joinedAt),
                      )}
                    </time>
                  </span>
                </div>
              </div>
              {showActions ? (
                <div className="shrink-0">
                  <TeamMemberActions
                    teamId={teamId}
                    teamName={teamName}
                    member={member}
                    isSelf={isSelf}
                    viewerRole={viewerRole}
                    ownerCount={ownerCount}
                    mode={actionMode}
                  />
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
