import Link from "next/link";
import { Users } from "lucide-react";

import type { TeamSummary } from "../types";
import { TeamRoleBadge } from "./TeamRoleBadge";

const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

export function TeamList({ teams }: { teams: TeamSummary[] }) {
  if (teams.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-6 text-center">
        <span className="flex size-10 items-center justify-center rounded-full bg-primary-soft text-primary">
          <Users aria-hidden="true" className="size-5" />
        </span>
        <p className="text-sm font-medium text-foreground">No teams yet</p>
        <p className="max-w-xs text-sm leading-5 text-foreground-secondary">
          Create your first team to start organizing projects and inviting
          teammates.
        </p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-border">
      {teams.map((team) => (
        <li key={team.id}>
          <Link
            href={`/teams/${team.id}`}
            className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-3 transition hover:bg-surface-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-sm font-semibold text-primary"
            >
              {getInitial(team.name)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">
                {team.name}
              </p>
              <p className="mt-0.5 text-xs text-foreground-secondary">
                Created {DATE_FORMATTER.format(new Date(team.createdAt))}
              </p>
            </div>
            <TeamRoleBadge role={team.role} />
          </Link>
        </li>
      ))}
    </ul>
  );
}

function getInitial(name: string): string {
  return Array.from(name.trim())[0]?.toUpperCase() ?? "T";
}
