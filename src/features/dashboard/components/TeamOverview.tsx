import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { getTeamInitials } from "@/components/shared/TeamAvatar";
import { Card } from "@/components/ui/card";
import type { DashboardTeam } from "@/lib/dashboard/types";
import { cn } from "@/lib/utils";

interface TeamOverviewProps {
  teams: DashboardTeam[];
}

function getTileClassName(index: number): string {
  if (index === 0) {
    return "bg-primary text-on-primary";
  }

  return index % 2 === 1
    ? "bg-primary-soft text-primary-strong"
    : "border border-border bg-surface-muted text-foreground";
}

function getRoleLabel(role: DashboardTeam["role"]): string {
  return role === "owner" ? "Owner" : "Member";
}

function getMemberLabel(count: number): string {
  return `${count} ${count === 1 ? "member" : "members"}`;
}

export function TeamOverview({ teams }: TeamOverviewProps) {
  return (
    <Card className="gap-0 rounded-xl py-0 shadow-panel [--card-spacing:0px]">
      <div className="flex flex-col gap-4 p-[25px]">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base leading-6 font-semibold tracking-[-0.1px] text-foreground">
            Team overview
          </h2>
          <span className="text-xs leading-4 font-medium text-foreground-secondary">
            {teams.length} {teams.length === 1 ? "team" : "teams"}
          </span>
        </div>

        <ul className="flex flex-col gap-2">
          {teams.map((team, index) => (
            <li key={team.id}>
              <Link
                href={`/teams/${team.id}`}
                className="group flex items-center gap-3 rounded-lg border border-border p-[13px] transition-colors hover:border-border-strong hover:bg-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-lg text-xs font-medium",
                    getTileClassName(index),
                  )}
                >
                  {getTeamInitials(team.name)}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm leading-5 font-semibold text-foreground">
                    {team.name}
                  </span>
                  <span className="block truncate text-body-tight text-foreground-secondary">
                    {getMemberLabel(team.memberCount)} ·{" "}
                    {getRoleLabel(team.role)}
                  </span>
                </span>

                <ChevronRight
                  aria-hidden="true"
                  className="size-[18px] shrink-0 text-foreground-secondary transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
