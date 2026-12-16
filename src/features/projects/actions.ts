"use server";

import { revalidatePath } from "next/cache";

import { isTeamId } from "@/features/teams/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

import type { CreateProjectState } from "./types";
import { getProjectFieldErrors, projectFormSchema } from "./validation";

/**
 * Creates a project in the given team. Project insert RLS requires the caller
 * to be an Owner of the team, and `created_by` is set from the verified JWT.
 */
export async function createProject(
  teamId: string,
  _previousState: CreateProjectState,
  formData: FormData,
): Promise<CreateProjectState> {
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
    const supabase = await createClient();
    const { data: claims, error: claimsError } = await supabase.auth.getClaims();
    const userId = claims?.claims?.sub;

    if (claimsError || !userId) {
      return { formError: "Your session expired. Sign in again and retry." };
    }

    const { error } = await supabase.from("projects").insert({
      team_id: teamId,
      name,
      description,
      created_by: userId,
    });

    if (error) {
      console.error("Failed to create a project", {
        teamId,
        code: error.code,
        message: error.message,
      });

      return { formError: getCreateProjectErrorMessage(error) };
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

function getCreateProjectErrorMessage(error: {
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
    return "Only the team owner can create a project.";
  }

  if (
    error.code === "23514" ||
    message.includes("projects_name_check")
  ) {
    return "That project name isn't valid. Use 1 to 80 characters.";
  }

  if (error.code === "23503" || message.includes("foreign key")) {
    return "Your profile or team is no longer available. Refresh the page and retry.";
  }

  if (error.code === "23502" || message.includes("null value")) {
    return "Project name is required.";
  }

  return "We couldn't create the project. Please try again.";
}
