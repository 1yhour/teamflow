"use server";

import { revalidatePath } from "next/cache";

import { isTeamId } from "@/features/teams/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

import type {
  MilestoneFormState,
  ProjectActionResult,
  ProjectFormState,
} from "./types";
import {
  getMilestoneFieldErrors,
  getProjectFieldErrors,
  milestoneFormSchema,
  projectFormSchema,
} from "./validation";

type ProjectSupabaseClient = Awaited<ReturnType<typeof createClient>>;

type ProjectOwnerAction = "create" | "rename" | "delete";
type OwnerAction = ProjectOwnerAction | "addMilestone";

function getOwnerPermissionErrorMessage(action: OwnerAction): string {
  switch (action) {
    case "create":
      return "Only the team owner can create a project.";
    case "rename":
      return "Only the team owner can rename a project.";
    case "delete":
      return "Only the team owner can delete a project.";
    case "addMilestone":
      return "Only the team owner can add milestones.";
  }
}

type OwnerContext =
  | { ok: true; supabase: ProjectSupabaseClient; userId: string }
  | { ok: false; error: string };

/**
 * The UI hides Owner-only controls, but every mutation still verifies the
 * caller's membership role here. RLS policies remain the database boundary;
 * this check makes a direct server-action call fail with a clear message.
 */
async function requireTeamOwner(
  teamId: string,
  action: OwnerAction,
): Promise<OwnerContext> {
  const supabase = await createClient();
  const { data: claims, error: claimsError } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;

  if (claimsError || !userId) {
    return {
      ok: false,
      error: "Your session expired. Sign in again and retry.",
    };
  }

  const { data: membership, error: membershipError } = await supabase
    .from("team_members")
    .select("role")
    .eq("team_id", teamId)
    .eq("user_id", userId)
    .maybeSingle();

  if (membershipError) {
    console.error("Failed to verify project team ownership", {
      teamId,
      action,
      code: membershipError.code,
      message: membershipError.message,
    });

    return {
      ok: false,
      error: "We couldn't verify your team access. Check your connection and try again.",
    };
  }

  if (!membership) {
    return { ok: false, error: "You don't have access to this team." };
  }

  if (membership.role !== "owner") {
    return {
      ok: false,
      error: getOwnerPermissionErrorMessage(action),
    };
  }

  return { ok: true, supabase, userId };
}

/**
 * Creates a project in the given team. The action checks the caller's Owner
 * role server-side, `created_by` is set from the verified JWT, and insert RLS
 * independently requires `is_team_owner(team_id)`.
 */
export async function createProject(
  teamId: string,
  _previousState: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  if (!isTeamId(teamId)) {
    return { formError: "Invalid team." };
  }

  if (!isSupabaseConfigured()) {
    return {
      formError:
        "Projects are unavailable because Supabase is not configured. Add the environment variables and restart the server.",
    };
  }

  const rawName = formData.get("name");
  const rawDescription = formData.get("description");
  const parsed = projectFormSchema.safeParse({
    name: typeof rawName === "string" ? rawName : "",
    description: typeof rawDescription === "string" ? rawDescription : "",
  });

  if (!parsed.success) {
    return { fieldErrors: getProjectFieldErrors(parsed.error) };
  }

  const { name } = parsed.data;
  const description =
    parsed.data.description.length > 0 ? parsed.data.description : null;

  try {
    const context = await requireTeamOwner(teamId, "create");

    if (!context.ok) {
      return { formError: context.error };
    }

    const { error } = await context.supabase.from("projects").insert({
      team_id: teamId,
      name,
      description,
      created_by: context.userId,
    });

    if (error) {
      console.error("Failed to create a project", {
        teamId,
        code: error.code,
        message: error.message,
      });

      return { formError: getProjectMutationErrorMessage(error, "create") };
    }
  } catch (error) {
    console.error(
      "Unexpected error while creating a project",
      error instanceof Error ? error.message : "Unknown error",
    );

    return {
      formError:
        "We couldn't create the project. Check your connection and try again.",
    };
  }

  revalidatePath(`/teams/${teamId}/projects`);
  revalidatePath("/teams");

  return { success: true };
}

/**
 * Renames a project and updates its description. Uses the same Zod schema on
 * the server as the dialog uses on the client, and re-checks ownership before
 * updating the row scoped to its team.
 */
export async function renameProject(
  teamId: string,
  projectId: string,
  _previousState: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  if (!isTeamId(teamId) || !isTeamId(projectId)) {
    return { formError: "Invalid project." };
  }

  if (!isSupabaseConfigured()) {
    return {
      formError:
        "Projects are unavailable because Supabase is not configured. Add the environment variables and restart the server.",
    };
  }

  const rawName = formData.get("name");
  const rawDescription = formData.get("description");
  const parsed = projectFormSchema.safeParse({
    name: typeof rawName === "string" ? rawName : "",
    description: typeof rawDescription === "string" ? rawDescription : "",
  });

  if (!parsed.success) {
    return { fieldErrors: getProjectFieldErrors(parsed.error) };
  }

  const { name } = parsed.data;
  const description =
    parsed.data.description.length > 0 ? parsed.data.description : null;

  try {
    const context = await requireTeamOwner(teamId, "rename");

    if (!context.ok) {
      return { formError: context.error };
    }

    const { data, error } = await context.supabase
      .from("projects")
      .update({ name, description })
      .eq("id", projectId)
      .eq("team_id", teamId)
      .select("id")
      .maybeSingle();

    if (error) {
      console.error("Failed to rename a project", {
        teamId,
        projectId,
        code: error.code,
        message: error.message,
      });

      return { formError: getProjectMutationErrorMessage(error, "rename") };
    }

    if (!data) {
      return {
        formError:
          "This project no longer exists. Refresh the page and try again.",
      };
    }
  } catch (error) {
    console.error(
      "Unexpected error while renaming a project",
      error instanceof Error ? error.message : "Unknown error",
    );

    return {
      formError:
        "We couldn't rename the project. Check your connection and try again.",
    };
  }

  revalidatePath(`/teams/${teamId}/projects`);

  return { success: true };
}

/**
 * Deletes a project and its milestones (cascade). Ownership is verified
 * server-side and again by delete RLS; the client redirects to the project
 * list after this resolves.
 */
export async function deleteProject(
  teamId: string,
  projectId: string,
): Promise<ProjectActionResult> {
  if (!isTeamId(teamId) || !isTeamId(projectId)) {
    return { error: "Invalid project." };
  }

  if (!isSupabaseConfigured()) {
    return {
      error:
        "Projects are unavailable because Supabase is not configured. Add the environment variables and restart the server.",
    };
  }

  try {
    const context = await requireTeamOwner(teamId, "delete");

    if (!context.ok) {
      return { error: context.error };
    }

    const { data, error } = await context.supabase
      .from("projects")
      .delete()
      .eq("id", projectId)
      .eq("team_id", teamId)
      .select("id")
      .maybeSingle();

    if (error) {
      console.error("Failed to delete a project", {
        teamId,
        projectId,
        code: error.code,
        message: error.message,
      });

      return { error: getProjectMutationErrorMessage(error, "delete") };
    }

    if (!data) {
      return {
        error: "This project no longer exists. Refresh the page and try again.",
      };
    }
  } catch (error) {
    console.error(
      "Unexpected error while deleting a project",
      error instanceof Error ? error.message : "Unknown error",
    );

    return {
      error:
        "We couldn't delete the project. Check your connection and try again.",
    };
  }

  revalidatePath(`/teams/${teamId}/projects`);
  revalidatePath("/teams");

  return { error: null };
}

/**
 * Adds a milestone to a project. Ownership is checked server-side and the
 * project is verified to belong to the team before inserting; milestone
 * insert RLS independently requires `is_project_owner(project_id)`.
 */
export async function createMilestone(
  teamId: string,
  projectId: string,
  _previousState: MilestoneFormState,
  formData: FormData,
): Promise<MilestoneFormState> {
  if (!isTeamId(teamId) || !isTeamId(projectId)) {
    return { formError: "Invalid project." };
  }

  if (!isSupabaseConfigured()) {
    return {
      formError:
        "Milestones are unavailable because Supabase is not configured. Add the environment variables and restart the server.",
    };
  }

  const rawTitle = formData.get("title");
  const rawDueDate = formData.get("dueDate");
  const parsed = milestoneFormSchema.safeParse({
    title: typeof rawTitle === "string" ? rawTitle : "",
    dueDate: typeof rawDueDate === "string" ? rawDueDate : "",
  });

  if (!parsed.success) {
    return { fieldErrors: getMilestoneFieldErrors(parsed.error) };
  }

  try {
    const context = await requireTeamOwner(teamId, "addMilestone");

    if (!context.ok) {
      return { formError: context.error };
    }

    const { data: project, error: projectError } = await context.supabase
      .from("projects")
      .select("id")
      .eq("id", projectId)
      .eq("team_id", teamId)
      .maybeSingle();

    if (projectError) {
      console.error("Failed to verify project before adding milestone", {
        teamId,
        projectId,
        code: projectError.code,
        message: projectError.message,
      });

      return {
        formError:
          "We couldn't verify this project. Check your connection and try again.",
      };
    }

    if (!project) {
      return {
        formError:
          "This project no longer exists. Refresh the page and try again.",
      };
    }

    const { error } = await context.supabase.from("milestones").insert({
      project_id: projectId,
      title: parsed.data.title,
      due_date: parsed.data.dueDate,
    });

    if (error) {
      console.error("Failed to add a milestone", {
        teamId,
        projectId,
        code: error.code,
        message: error.message,
      });

      return { formError: getMilestoneMutationErrorMessage(error) };
    }
  } catch (error) {
    console.error(
      "Unexpected error while adding a milestone",
      error instanceof Error ? error.message : "Unknown error",
    );

    return {
      formError:
        "We couldn't add the milestone. Check your connection and try again.",
    };
  }

  revalidatePath(`/teams/${teamId}/projects/${projectId}`);
  revalidatePath(`/teams/${teamId}/projects`);

  return { success: true };
}

function getMilestoneMutationErrorMessage(error: {
  code?: string;
  message?: string;
}): string {
  const message = error.message?.toLowerCase() ?? "";

  if (message.includes("not authenticated") || message.includes("jwt")) {
    return "Your session expired. Sign in again and retry.";
  }

  if (
    error.code === "42501" ||
    message.includes("row-level security") ||
    message.includes("permission denied")
  ) {
    return "Only the team owner can add milestones.";
  }

  if (
    error.code === "23514" ||
    message.includes("milestones_title_check")
  ) {
    return "That milestone title isn't valid. Use 1 to 80 characters.";
  }

  if (error.code === "23502" || message.includes("null value")) {
    return "Milestone title and due date are required.";
  }

  if (error.code === "23503" || message.includes("foreign key")) {
    return "This project no longer exists. Refresh the page and try again.";
  }

  return "We couldn't add the milestone. Please try again.";
}

function getProjectMutationErrorMessage(
  error: { code?: string; message?: string },
  action: ProjectOwnerAction,
): string {
  const message = error.message?.toLowerCase() ?? "";

  if (message.includes("not authenticated") || message.includes("jwt")) {
    return "Your session expired. Sign in again and retry.";
  }

  if (
    error.code === "42501" ||
    message.includes("row-level security") ||
    message.includes("permission denied")
  ) {
    return getOwnerPermissionErrorMessage(action);
  }

  if (
    action !== "delete" &&
    (error.code === "23514" || message.includes("projects_name_check"))
  ) {
    return "That project name isn't valid. Use 1 to 80 characters.";
  }

  if (
    action !== "delete" &&
    (error.code === "23502" || message.includes("null value"))
  ) {
    return "Project name is required.";
  }

  if (action === "create" && (error.code === "23503" || message.includes("foreign key"))) {
    return "Your profile or team is no longer available. Refresh the page and retry.";
  }

  if (action === "rename") {
    return "We couldn't rename the project. Please try again.";
  }

  if (action === "delete") {
    return "We couldn't delete the project. Please try again.";
  }

  return "We couldn't create the project. Please try again.";
}
