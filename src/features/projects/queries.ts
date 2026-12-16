import { isTeamId } from "@/features/teams/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

import type { ProjectListResult, ProjectSummary } from "./types";

interface ProjectRow {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
  milestones: { count: number }[] | null;
}

const PROJECTS_ERROR_MESSAGE =
  "We couldn't load the projects. Check your connection and try again.";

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
