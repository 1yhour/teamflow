import { isTeamId } from "@/features/teams/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

import type {
  MilestoneListResult,
  MilestoneSummary,
  ProjectDetail,
  ProjectDetailResult,
  ProjectListResult,
  ProjectSummary,
} from "./types";

interface ProjectRow {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
  milestones: { count: number }[] | null;
}

interface ProjectDetailRow {
  id: string;
  team_id: string;
  name: string;
  description: string | null;
  created_at: string;
}

interface MilestoneRow {
  id: string;
  title: string;
  due_date: string;
}

const PROJECTS_ERROR_MESSAGE =
  "We couldn't load the projects. Check your connection and try again.";
const PROJECT_DETAIL_ERROR_MESSAGE =
  "We couldn't load this project. Check your connection and try again.";
const MILESTONES_ERROR_MESSAGE =
  "We couldn't load the milestones. Check your connection and try again.";

/**
 * Loads a team's projects with their milestone counts in one PostgREST query.
 * RLS on projects already limits rows to teams the caller belongs to.
 */
export async function getTeamProjects(
  teamId: string,
): Promise<ProjectListResult> {
  if (!isTeamId(teamId)) {
    return { projects: [], error: null };
  }

  if (!isSupabaseConfigured()) {
    return {
      projects: [],
      error:
        "Projects are unavailable because Supabase is not configured. Add the environment variables and restart the server.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .select("id, name, description, created_at, milestones(count)")
    .eq("team_id", teamId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to load team projects", {
      teamId,
      code: error.code,
      message: error.message,
    });

    return { projects: [], error: PROJECTS_ERROR_MESSAGE };
  }

  const projects: ProjectSummary[] = (
    (data ?? []) as unknown as ProjectRow[]
  ).map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    milestoneCount: row.milestones?.[0]?.count ?? 0,
    createdAt: row.created_at,
  }));

  return { projects, error: null };
}

/**
 * Loads one project scoped to its team. Filtering by both IDs ensures a
 * project from another team cannot be opened under this team's URL.
 */
export async function getProjectForUser(
  teamId: string,
  projectId: string,
): Promise<ProjectDetailResult> {
  if (!isTeamId(teamId) || !isTeamId(projectId)) {
    return { project: null, error: null };
  }

  if (!isSupabaseConfigured()) {
    return {
      project: null,
      error:
        "This project is unavailable because Supabase is not configured. Add the environment variables and restart the server.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .select("id, team_id, name, description, created_at")
    .eq("id", projectId)
    .eq("team_id", teamId)
    .maybeSingle();

  if (error) {
    console.error("Failed to load a project", {
      teamId,
      projectId,
      code: error.code,
      message: error.message,
    });

    return { project: null, error: PROJECT_DETAIL_ERROR_MESSAGE };
  }

  if (!data) {
    return { project: null, error: null };
  }

  const row = data as unknown as ProjectDetailRow;
  const project: ProjectDetail = {
    id: row.id,
    teamId: row.team_id,
    name: row.name,
    description: row.description,
    createdAt: row.created_at,
  };

  return { project, error: null };
}

/**
 * Loads milestones sorted by due date, earliest first. Task counts stay at
 * 0/0 for now and are passed through props so they can be wired into tasks
 * later without changing this component's API.
 */
export async function getProjectMilestones(
  projectId: string,
): Promise<MilestoneListResult> {
  if (!isTeamId(projectId)) {
    return { milestones: [], error: null };
  }

  if (!isSupabaseConfigured()) {
    return {
      milestones: [],
      error:
        "Milestones are unavailable because Supabase is not configured. Add the environment variables and restart the server.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("milestones")
    .select("id, title, due_date")
    .eq("project_id", projectId)
    .order("due_date", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Failed to load project milestones", {
      projectId,
      code: error.code,
      message: error.message,
    });

    return { milestones: [], error: MILESTONES_ERROR_MESSAGE };
  }

  const milestones: MilestoneSummary[] = (
    (data ?? []) as unknown as MilestoneRow[]
  ).map((row) => ({
    id: row.id,
    title: row.title,
    dueDate: row.due_date,
    completedTaskCount: 0,
    totalTaskCount: 0,
  }));

  return { milestones, error: null };
}
