import { Flag, Folder } from "lucide-react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

import type { ProjectSummary } from "../types";

export function ProjectCard({ project }: { project: ProjectSummary }) {
  const headingId = `project-${project.id}`;
  const description = project.description?.trim();
  const milestoneLabel = `${project.milestoneCount} milestone${
    project.milestoneCount === 1 ? "" : "s"
  }`;

  return (
    <article aria-labelledby={headingId} className="h-full">
      <Card className="h-full min-h-[200px] gap-0 rounded-xl py-0 shadow-stat">
        <div className="flex h-full flex-col p-6">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary-strong"
            >
              <Folder className="size-5" />
            </span>

            <div className="min-w-0 flex-1">
              <h2
                id={headingId}
                title={project.name}
                className="line-clamp-2 text-base leading-6 font-semibold tracking-[-0.1px] break-words text-foreground"
              >
                {project.name}
              </h2>
            </div>
          </div>

          <p
            title={description ?? undefined}
            className={cn(
              "mt-4 line-clamp-2 text-sm leading-5",
              description
                ? "text-foreground-secondary"
                : "text-foreground-secondary italic",
            )}
          >
            {description ?? "No description added."}
          </p>

          <div className="mt-auto pt-6">
            <div className="flex items-center gap-2 border-t border-border pt-4">
              <Flag
                aria-hidden="true"
                className="size-4 shrink-0 text-foreground-secondary"
              />
              <span className="text-body-tight font-medium text-foreground-strong-secondary">
                {milestoneLabel}
              </span>
            </div>
          </div>
        </div>
      </Card>
    </article>
  );
}
