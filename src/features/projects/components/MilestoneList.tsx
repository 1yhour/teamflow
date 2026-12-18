import { AlertCircle, CalendarDays, Flag } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  formatLongDate,
  getLocalDateOnly,
  type DateOnly,
} from "@/lib/dates";
import { cn } from "@/lib/utils";

import type { MilestoneSummary } from "../types";
import { MilestoneProgress } from "./MilestoneProgress";

interface MilestoneListProps {
  milestones: MilestoneSummary[];
}

function isMilestoneOverdue(
  milestone: MilestoneSummary,
  today: DateOnly,
): boolean {
  const isComplete =
    milestone.totalTaskCount > 0 &&
    milestone.completedTaskCount >= milestone.totalTaskCount;

  return milestone.dueDate < today && !isComplete;
}

export function MilestoneList({ milestones }: MilestoneListProps) {
  const today = getLocalDateOnly();

  return (
    <ol className="space-y-3">
      {milestones.map((milestone) => {
        const overdue = isMilestoneOverdue(milestone, today);

        return (
          <li key={milestone.id}>
            <Card className="rounded-xl py-0 shadow-panel [--card-spacing:0px]">
              <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-lg",
                      overdue
                        ? "bg-danger-surface text-danger-strong"
                        : "bg-primary-soft text-primary-strong",
                    )}
                  >
                    <Flag className="size-5" />
                  </span>

                  <div className="min-w-0">
                    <h3 className="text-base leading-6 font-semibold tracking-[-0.1px] break-words text-foreground">
                      {milestone.title}
                    </h3>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                      <p
                        className={cn(
                          "inline-flex items-center gap-1.5 text-body-tight",
                          overdue
                            ? "font-medium text-danger"
                            : "text-foreground-secondary",
                        )}
                      >
                        <CalendarDays
                          aria-hidden="true"
                          className="size-4 shrink-0"
                        />
                        <span>
                          Due{" "}
                          <time dateTime={milestone.dueDate}>
                            {formatLongDate(milestone.dueDate)}
                          </time>
                        </span>
                      </p>

                      {overdue ? (
                        <Badge variant="danger" className="gap-1">
                          <AlertCircle aria-hidden="true" />
                          Overdue
                        </Badge>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="w-full shrink-0 sm:w-44 sm:pt-1">
                  <MilestoneProgress
                    completed={milestone.completedTaskCount}
                    total={milestone.totalTaskCount}
                  />
                </div>
              </div>
            </Card>
          </li>
        );
      })}
    </ol>
  );
}
