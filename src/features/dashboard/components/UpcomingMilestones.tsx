import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

import type { DashboardMilestone } from "../types";

interface UpcomingMilestonesProps {
  milestones: DashboardMilestone[];
  sprint: string;
}

export function UpcomingMilestones({
  milestones,
  sprint,
}: UpcomingMilestonesProps) {
  return (
    <Card className="gap-0 rounded-xl py-0 shadow-1 [--card-spacing:0px]">
      <div className="flex items-start justify-between gap-3 border-b border-border px-6 py-5">
        <div className="space-y-1">
          <h2 className="text-base leading-6 font-semibold text-foreground">
            Upcoming milestones
          </h2>
          <p className="text-body-tight text-foreground-secondary">
            Shared content container for active team deliverables
          </p>
        </div>
        <Badge variant="primary" className="shrink-0 rounded-md">
          {sprint}
        </Badge>
      </div>

      <ul className="divide-y divide-border">
        {milestones.map((milestone) => (
          <li
            key={milestone.id}
            className="flex flex-col gap-2 px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">
                {milestone.title}
              </p>
              <p className="mt-1 truncate text-body-tight text-foreground-secondary">
                {milestone.project} · Assigned to {milestone.assignee}
              </p>
            </div>

            <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
              <span className="text-body-tight text-foreground-secondary">
                {milestone.dueDate}
              </span>
              <Badge
                variant={milestone.status.tone}
                className="rounded-md"
              >
                {milestone.status.label}
              </Badge>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
