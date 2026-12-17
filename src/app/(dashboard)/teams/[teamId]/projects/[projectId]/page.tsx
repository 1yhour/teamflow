import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AlertCircle, ArrowLeft } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/features/auth/server";
import { PageBody } from "@/features/navigation/components/PageBody";
import { PageHeader } from "@/features/navigation/components/PageHeader";
import { AddMilestoneForm } from "@/features/projects/components/AddMilestoneForm";
import { MilestoneList } from "@/features/projects/components/MilestoneList";
import { MilestoneProgress } from "@/features/projects/components/MilestoneProgress";
import {
  MilestonesEmptyState,
  MilestonesErrorState,
} from "@/features/projects/components/MilestonesStates";
import { ProjectDetailSkeleton } from "@/features/projects/components/ProjectDetailSkeleton";
import { ProjectsRetryButton } from "@/features/projects/components/ProjectsRetryButton";
import {
  getProjectForUser,
  getProjectMilestones,
} from "@/features/projects/queries";
import type { MilestoneSummary, ProjectDetail } from "@/features/projects/types";
import { CreateTaskButton } from "@/features/tasks/components/CreateTaskButton";
import type {
  TaskAssigneeOption,
  TaskMilestoneOption,
} from "@/features/tasks/types";
import { getTeamForUser, getTeamMembers } from "@/features/teams/server";
import type { TeamDetail } from "@/features/teams/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Project",
};

export default function ProjectDetailPage({
  params,
}: PageProps<"/teams/[teamId]/projects/[projectId]">) {
  return (
    <Suspense fallback={<ProjectDetailSkeleton />}>
      <ProjectDetailContent params={params} />
    </Suspense>
  );
}

async function ProjectDetailContent({
  params,
}: Pick<
  PageProps<"/teams/[teamId]/projects/[projectId]">,
  "params"
>) {
  const user = await requireUser();
  const { teamId, projectId } = await params;
  const { team, error: teamError } = await getTeamForUser(teamId, user.id);

  if (teamError) {
    return (
      <ProjectDetailErrorPage
        heading="We couldn't load this team"
        message={teamError}
        backHref="/teams"
        backLabel="Back to teams"
      />
    );
  }

  if (!team) {
    notFound();
  }

  const { project, error: projectError } = await getProjectForUser(
    team.id,
    projectId,
  );

  if (projectError) {
    return (
      <ProjectDetailErrorPage
        heading="We couldn't load this project"
        message={projectError}
        backHref={`/teams/${team.id}/projects`}
        backLabel="Back to projects"
      />
    );
  }

  if (!project) {
    notFound();
  }

  const [milestonesResult, membersResult] = await Promise.all([
    getProjectMilestones(project.id),
    getTeamMembers(team.id),
  ]);
  const members: TaskAssigneeOption[] = membersResult.members.map(
    (member) => ({
      id: member.userId,
      displayName: member.displayName,
    }),
  );

  return (
    <ProjectDetailView
      team={team}
      project={project}
      milestones={milestonesResult.milestones}
      milestonesError={milestonesResult.error}
      members={members}
      membersError={membersResult.error}
    />
  );
}

function ProjectDetailView({
  team,
  project,
  milestones,
  milestonesError,
  members,
  membersError,
}: {
  team: TeamDetail;
  project: ProjectDetail;
  milestones: MilestoneSummary[];
  milestonesError: string | null;
  members: TaskAssigneeOption[];
  membersError: string | null;
}) {
  const isOwner = team.role === "owner";
  const milestoneCount = milestonesError ? null : milestones.length;
  const milestoneOptions: TaskMilestoneOption[] = milestones.map(
    (milestone) => ({
      id: milestone.id,
      title: milestone.title,
      dueDate: milestone.dueDate,
    }),
  );
  const countLabel =
    milestoneCount !== null
      ? `${milestoneCount} milestone${milestoneCount === 1 ? "" : "s"}`
      : null;
  const description = project.description?.trim() || "No description added.";

  return (
    <>
      <PageHeader
        breadcrumbs={[
          { label: team.name, href: `/teams/${team.id}` },
          { label: "Projects", href: `/teams/${team.id}/projects` },
          { label: project.name },
        ]}
        title={project.name}
        description={description}
        actions={
          <>
            <Link
              href={`/teams/${team.id}/projects`}
              className={cn(buttonVariants({ variant: "outline" }), "h-10")}
            >
              <ArrowLeft aria-hidden="true" />
              Back to projects
            </Link>
            <CreateTaskButton
              projectId={project.id}
              projectName={project.name}
              teamName={team.name}
              members={members}
              membersError={membersError}
              milestones={milestoneOptions}
              className="h-10"
            />
          </>
        }
      />

      <PageBody>
        <div className="space-y-6">
          <section
            aria-labelledby="milestone-progress-heading"
            className="rounded-xl border border-border bg-card p-5 shadow-panel sm:flex sm:items-center sm:justify-between sm:gap-6"
          >
            <div className="min-w-0">
              <h2
                id="milestone-progress-heading"
                className="text-base leading-6 font-semibold tracking-[-0.1px] text-foreground"
              >
                Milestone progress
              </h2>
              <p className="mt-1 text-body-tight text-foreground-secondary">
                Tasks completed across this project&apos;s milestones.
              </p>
            </div>

            <MilestoneProgress
              completed={0}
              total={0}
              className="mt-4 w-full sm:mt-0 sm:max-w-xs"
            />
          </section>

          <div
            className={cn(
              "grid gap-6",
              isOwner && "lg:grid-cols-[minmax(0,1fr)_360px]",
            )}
          >
            <section aria-labelledby="milestones-heading" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2
                    id="milestones-heading"
                    className="text-lg leading-7 font-semibold tracking-[-0.1px] text-foreground"
                  >
                    Milestones
                  </h2>
                  <p className="mt-1 text-body-tight text-foreground-secondary">
                    Sorted by due date, earliest first.
                  </p>
                </div>

                {countLabel ? (
                  <Badge
                    variant="primary"
                    className="h-5 shrink-0 rounded-md px-2 text-xs leading-4 font-medium tracking-[0.1px]"
                  >
                    {countLabel}
                  </Badge>
                ) : null}
              </div>

              {milestonesError ? (
                <MilestonesErrorState message={milestonesError} />
              ) : milestones.length === 0 ? (
                <MilestonesEmptyState role={team.role} />
              ) : (
                <MilestoneList milestones={milestones} />
              )}
            </section>

            {isOwner ? (
              <aside aria-label="Add milestone">
                <AddMilestoneForm teamId={team.id} projectId={project.id} />
              </aside>
            ) : null}
          </div>
        </div>
      </PageBody>
    </>
  );
}

function ProjectDetailErrorPage({
  heading,
  message,
  backHref,
  backLabel,
}: {
  heading: string;
  message: string;
  backHref: string;
  backLabel: string;
}) {
  return (
    <PageBody size="narrow">
      <div className="max-w-3xl space-y-6">
        <section>
          <p className="text-body-tight text-foreground-secondary">Project</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-[-0.4px] text-foreground">
            {heading}
          </h1>
          <p className="mt-2 text-sm leading-5 text-foreground-secondary">
            The project may still be available. Try loading it again.
          </p>
        </section>

        <div className="rounded-xl border border-border bg-card p-6">
          <Alert variant="destructive">
            <AlertCircle aria-hidden="true" />
            <AlertTitle>Couldn&apos;t load project</AlertTitle>
            <AlertDescription>{message}</AlertDescription>
          </Alert>
          <div className="mt-4 flex flex-wrap gap-3">
            <ProjectsRetryButton />
            <Link
              href={backHref}
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              {backLabel}
            </Link>
          </div>
        </div>
      </div>
    </PageBody>
  );
}
