import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { getTeamInitials } from "@/components/shared/TeamAvatar";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatRelativeTime } from "@/lib/dates";
import { cn } from "@/lib/utils";

import type { TeamCardSummary } from "../types";
import { TeamRoleBadge } from "./TeamRoleBadge";

export type TeamTileVariant = "primary" | "soft" | "neutral";

const TILE_CLASSES: Record<TeamTileVariant, string> = {
  primary: "bg-primary text-on-primary",
  soft: "bg-primary-soft text-primary-strong",
  neutral: "border border-border bg-surface-muted text-foreground",
};

interface TeamCardProps {
  team: TeamCardSummary;
  tileVariant: TeamTileVariant;
}

export function TeamCard({ team, tileVariant }: TeamCardProps) {
  const description = team.description?.trim();
  const headingId = `team-${team.id}`;

  return (
    <article aria-labelledby={headingId} className="h-full">
      <Card className="h-full min-h-[275px] gap-0 rounded-xl py-0 shadow-stat [--card-spacing:25px]">
        <div className="flex flex-1 flex-col px-[25px] py-[25px]">
          <div className="space-y-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-11 shrink-0 items-center justify-center rounded-lg text-base leading-6 font-semibold tracking-[-0.1px]",
                    TILE_CLASSES[tileVariant],
                  )}
                >
                  {getTeamInitials(team.name)}
                </span>

                <div className="min-w-0">
                  <h2
                    id={headingId}
                    title={team.name}
                    className="truncate text-base leading-6 font-semibold tracking-[-0.1px] text-foreground"
                  >
                    {team.name}
                  </h2>
                  {description ? (
                    <p className="line-clamp-2 text-body-tight text-foreground-secondary">
                      {description}
                    </p>
                  ) : null}
                </div>
              </div>

              <TeamRoleBadge role={team.role} />
            </div>

            <dl className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1 rounded-lg border border-border bg-background p-[13px]">
                <dt className="text-xs leading-4 font-medium tracking-[0.1px] text-foreground-secondary">
                  Members
                </dt>
                <dd className="text-base leading-6 font-semibold tracking-[-0.1px] text-foreground">
                  {team.memberCount}
                </dd>
              </div>

              <div className="flex flex-col gap-1 rounded-lg border border-border bg-background p-[13px]">
                <dt className="text-xs leading-4 font-medium tracking-[0.1px] text-foreground-secondary">
                  Projects
                </dt>
                <dd className="text-base leading-6 font-semibold tracking-[-0.1px] text-foreground">
                  {team.projectCount}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-[17px]">
            <p className="min-w-0 truncate text-body-tight text-foreground-secondary">
              Created {formatRelativeTime(team.createdAt)}
            </p>

            <Link
              href={`/teams/${team.id}`}
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-[34px] shrink-0 gap-1 rounded-lg px-[13px] text-xs leading-4 font-medium tracking-[0.1px]",
              )}
            >
              Open team
              <span className="sr-only"> {team.name}</span>
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </div>
      </Card>
    </article>
  );
}
