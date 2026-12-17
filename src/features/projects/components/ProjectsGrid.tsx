import type { TeamRole } from "@/features/teams/types";

import type { ProjectSummary } from "../types";
import { ProjectCard } from "./ProjectCard";

interface ProjectsGridProps {
  teamId: string;
  projects: ProjectSummary[];
  viewerRole: TeamRole;
}

export function ProjectsGrid({
  teamId,
  projects,
  viewerRole,
}: ProjectsGridProps) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {projects.map((project) => (
        <ProjectCard
          key={project.id}
          teamId={teamId}
          project={project}
          viewerRole={viewerRole}
        />
      ))}
    </div>
  );
}
