import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AlertCircle, Plus } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/features/auth/server";
import { PageBody } from "@/features/navigation/components/PageBody";
import { PageHeader } from "@/features/navigation/components/PageHeader";
import { CreateProjectDialogProvider } from "@/features/projects/components/CreateProjectDialogProvider";
import { NewProjectButton } from "@/features/projects/components/NewProjectButton";
import { ProjectsErrorState, ProjectsEmptyState } from "@/features/projects/components/ProjectsStates";
import { ProjectsGrid } from "@/features/projects/components/ProjectsGrid";
import { ProjectsRetryButton } from "@/features/projects/components/ProjectsRetryButton";
import { TeamProjectsSkeleton } from "@/features/projects/components/TeamProjectsSkeleton";
import { getTeamProjects } from "@/features/projects/queries";
import type { ProjectSummary } from "@/features/projects/types";
import { getTeamForUser } from "@/features/teams/server";
import type { TeamDetail } from "@/features/teams/types";

export const metadata: Metadata = {
  title: "Projects",
};

export default function TeamProjectsPage({
  params,
}: PageProps<"/teams/[teamId]/projects">) {
  return (
    <Suspense fallback={<TeamProjectsSkeleton />}>
      <TeamProjectsContent params={params} />
    </Suspense>
  );
}

async function TeamProjectsContent({
  params,
}: Pick<PageProps<"/teams/[teamId]/projects">, "params">) {
  const user = await requireUser();
  const { teamId } = await params;
  const { team, error } = await getTeamForUser(teamId, user.id);

  if (error) {
    return <TeamProjectsErrorPage teamId={teamId} message={error} />;
  }

  if (!team) {
    notFound();
  }

  const projectsResult = await getTeamProjects(team.id);

  return (
    <TeamProjectsView
      team={team}
      projects={projectsResult.projects}
      projectsError={projectsResult.error}
    />
  );
}

function TeamProjectsView({
  team,
  projects,
  projectsError,
}: {
  team: TeamDetail;
  projects: ProjectSummary[];
  projectsError: string | null;
}) {
  const isOwner = team.role === "owner";
  const projectCount = projectsError ? null : projects.length;
  const countLabel = projectCount !== null
    ? `${projectCount} project${projectCount === 1 ? "" : "s"}`
    : null;
  const description = team.description
    ? `${team.description.trim()} Explore the projects your team is working on.`
    : "Explore the projects your team is working on.";

  return (
    <CreateProjectDialogProvider teamId={team.id} teamName={team.name}>
      <PageHeader
        breadcrumbs={[
          { label: team.name, href: `/teams/${team.id}` },
          { label: "Projects" },
        ]}
        title={team.name}
        titleAccessory={
          countLabel ? (
            <Badge
              variant="primary"
              className="h-5 shrink-0 rounded-md px-2 text-xs leading-4 font-medium tracking-[0.1px]"
            >
              {countLabel}
            </Badge>
          ) : undefined
        }
        description={description}
        actions={
          isOwner ? (
            <NewProjectButton className="h-9">
              <Plus aria-hidden="true" className="size-[18px]" />
              New project
            </NewProjectButton>
          ) : undefined
        }
      />

      <PageBody>
        {projectsError ? (
          <ProjectsErrorState message={projectsError} />
        ) : projects.length === 0 ? (
          <ProjectsEmptyState role={team.role} />
        ) : (
          <ProjectsGrid
            teamId={team.id}
            projects={projects}
            viewerRole={team.role}
          />
        )}
      </PageBody>
    </CreateProjectDialogProvider>
  );
}

function TeamProjectsErrorPage({
  teamId,
  message,
}: {
  teamId: string;
  message: string;
}) {
  return (
    <PageBody size="narrow">
      <div className="max-w-3xl space-y-6">
        <section>
          <p className="text-body-tight text-foreground-secondary">Projects</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-[-0.4px] text-foreground">
            We couldn&apos;t load this team
          </h1>
          <p className="mt-2 text-sm leading-5 text-foreground-secondary">
            The team&apos;s projects may still be available. Try loading them
            again.
          </p>
        </section>

        <div className="rounded-xl border border-border bg-card p-6">
          <Alert variant="destructive">
            <AlertCircle aria-hidden="true" />
            <AlertTitle>Couldn&apos;t load projects</AlertTitle>
            <AlertDescription>{message}</AlertDescription>
          </Alert>
          <div className="mt-4 flex flex-wrap gap-3">
            <ProjectsRetryButton />
            <Link
              href="/teams"
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              Back to teams
            </Link>
          </div>
        </div>

        <p className="text-xs leading-5 text-foreground-secondary">
          Team ID: <span className="font-mono">{teamId}</span>
        </p>
      </div>
    </PageBody>
  );
}
