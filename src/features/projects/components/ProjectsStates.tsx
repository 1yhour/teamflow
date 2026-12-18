import { FolderOpen, FolderPlus, Plus, TriangleAlert } from "lucide-react";

import { Card } from "@/components/ui/card";
import { NewProjectButton } from "@/features/projects/components/NewProjectButton";
import type { TeamRole } from "@/features/teams/types";

import { ProjectsRetryButton } from "./ProjectsRetryButton";

export function ProjectsEmptyState({ role }: { role: TeamRole }) {
  if (role === "owner") {
    return (
      <Card className="rounded-xl py-0 shadow-panel [--card-spacing:0px]">
        <div className="flex flex-col items-center gap-4 px-6 py-16 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-primary-soft text-primary-strong">
            <FolderPlus aria-hidden="true" className="size-6" />
          </span>

          <div className="space-y-1">
            <h2 className="text-base leading-6 font-semibold tracking-[-0.1px] text-foreground">
              Create your first project
            </h2>
            <p className="mx-auto max-w-md text-body-tight text-foreground-secondary">
              Projects hold your team&apos;s milestones and tasks. Create one to
              start planning what comes next.
            </p>
          </div>

          <NewProjectButton className="rounded-lg">
            <Plus aria-hidden="true" />
            New project
          </NewProjectButton>
        </div>
      </Card>
    );
  }

  return (
    <Card className="rounded-xl py-0 shadow-panel [--card-spacing:0px]">
      <div className="flex flex-col items-center gap-4 px-6 py-16 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-surface-muted text-foreground-secondary">
          <FolderOpen aria-hidden="true" className="size-6" />
        </span>

        <div className="space-y-1">
          <h2 className="text-base leading-6 font-semibold tracking-[-0.1px] text-foreground">
            No projects yet
          </h2>
          <p className="mx-auto max-w-md text-body-tight text-foreground-secondary">
            The team owner hasn&apos;t created any projects yet. Check back soon.
          </p>
        </div>
      </div>
    </Card>
  );
}

export function ProjectsErrorState({ message }: { message: string }) {
  return (
    <Card
      role="alert"
      className="rounded-xl py-0 shadow-panel [--card-spacing:0px]"
    >
      <div className="flex flex-col items-center gap-4 px-6 py-16 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-danger-surface text-danger-strong">
          <TriangleAlert aria-hidden="true" className="size-6" />
        </span>

        <div className="space-y-1">
          <h2 className="text-base leading-6 font-semibold tracking-[-0.1px] text-foreground">
            We couldn&apos;t load projects
          </h2>
          <p className="mx-auto max-w-md text-body-tight text-foreground-secondary">
            {message}
          </p>
        </div>

        <ProjectsRetryButton />
      </div>
    </Card>
  );
}
