import { CalendarClock, TriangleAlert } from "lucide-react";

import { Card } from "@/components/ui/card";
import type { TeamRole } from "@/features/teams/types";

import { ProjectsRetryButton } from "./ProjectsRetryButton";

export function MilestonesEmptyState({ role }: { role: TeamRole }) {
  const isOwner = role === "owner";

  return (
    <Card className="rounded-xl py-0 shadow-panel [--card-spacing:0px]">
      <div className="flex flex-col items-center gap-4 px-6 py-14 text-center">
        <span
          className={
            isOwner
              ? "flex size-12 items-center justify-center rounded-full bg-primary-soft text-primary-strong"
              : "flex size-12 items-center justify-center rounded-full bg-surface-muted text-foreground-secondary"
          }
        >
          <CalendarClock aria-hidden="true" className="size-6" />
        </span>

        <div className="space-y-1">
          <h3 className="text-base leading-6 font-semibold tracking-[-0.1px] text-foreground">
            No milestones yet
          </h3>
          <p className="mx-auto max-w-md text-body-tight text-foreground-secondary">
            {isOwner
              ? "Add your first milestone to break this project into clear checkpoints."
              : "The team owner hasn't added any milestones yet. Check back soon."}
          </p>
        </div>
      </div>
    </Card>
  );
}

export function MilestonesErrorState({ message }: { message: string }) {
  return (
    <Card
      role="alert"
      className="rounded-xl py-0 shadow-panel [--card-spacing:0px]"
    >
      <div className="flex flex-col items-center gap-4 px-6 py-14 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-danger-surface text-danger-strong">
          <TriangleAlert aria-hidden="true" className="size-6" />
        </span>

        <div className="space-y-1">
          <h3 className="text-base leading-6 font-semibold tracking-[-0.1px] text-foreground">
            We couldn&apos;t load milestones
          </h3>
          <p className="mx-auto max-w-md text-body-tight text-foreground-secondary">
            {message}
          </p>
        </div>

        <ProjectsRetryButton />
      </div>
    </Card>
  );
}
