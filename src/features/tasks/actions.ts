"use server";

import { revalidatePath } from "next/cache";

import { isTeamId } from "@/features/teams/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import type { TablesInsert } from "@/types/database";

import type { TaskFormState } from "./types";
import { getTaskFieldErrors, taskFormSchema } from "./validation";

/**
 * Creates a task in a project. The project is loaded under RLS to derive its
 * team server-side; the database trigger also sets `team_id` and `created_by`.
 * Neither column is sent by the client or included in the insert payload.
 */
export async function createTask(
  projectId: string,
  _previousState: TaskFormState,
  formData: FormData,
): Promise<TaskFormState> {
  if (!isTeamId(projectId)) {
    return { formError: "Invalid project." };
  }

  if (!isSupabaseConfigured()) {
    return {
      formError:
        "Tasks are unavailable because Supabase is not configured. Add the environment variables and restart the server.",
    };
  }

  const rawTitle = formData.get("title");
  const rawDescription = formData.get("description");
  const rawAssigneeId = formData.get("assigneeId");
  const rawPriority = formData.get("priority");
  const rawDueDate = formData.get("dueDate");
  const rawMilestoneId = formData.get("milestoneId");

  const parsed = taskFormSchema.safeParse({
    title: typeof rawTitle === "string" ? rawTitle : "",
    description: typeof rawDescription === "string" ? rawDescription : "",
    assigneeId: typeof rawAssigneeId === "string" ? rawAssigneeId : "",
    priority:
      typeof rawPriority === "string" && rawPriority.length > 0
        ? rawPriority
        : "medium",
    dueDate: typeof rawDueDate === "string" ? rawDueDate : "",
    milestoneId: typeof rawMilestoneId === "string" ? rawMilestoneId : "",
  });

  if (!parsed.success) {
    return { fieldErrors: getTaskFieldErrors(parsed.error) };
  }

  const { title, description, assigneeId, priority, dueDate, milestoneId } =
    parsed.data;
  let projectTeamId = "";

  try {
    const supabase = await createClient();
    const { data: claims, error: claimsError } =
      await supabase.auth.getClaims();

    if (claimsError || !claims?.claims?.sub) {
      return {
        formError: "Your session expired. Sign in again and retry.",
      };
    }

    const { data: project, error: projectError } = await supabase
      .from("projects")
      .select("id, team_id")
      .eq("id", projectId)
      .maybeSingle();

    if (projectError) {
      console.error("Failed to verify project before creating a task", {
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
          "This project no longer exists or you no longer have access. Refresh the page and try again.",
      };
    }

    projectTeamId = project.team_id;

    // The generated Insert type still requires team_id even though the
    // database trigger fills it. Cast only at the insert boundary; team_id is
    // deliberately absent from the runtime payload.
    type TaskInsertWithoutTeam = Omit<TablesInsert<"tasks">, "team_id">;

    const insertPayload: TaskInsertWithoutTeam = {
      project_id: projectId,
      title,
      description: description.length > 0 ? description : null,
      priority,
      assignee_id: assigneeId.length > 0 ? assigneeId : null,
      milestone_id: milestoneId.length > 0 ? milestoneId : null,
      due_date: dueDate.length > 0 ? dueDate : null,
    };

    const { error } = await supabase
      .from("tasks")
      .insert(insertPayload as unknown as TablesInsert<"tasks">);

    if (error) {
      console.error("Failed to create a task", {
        teamId: projectTeamId,
        projectId,
        code: error.code,
        message: error.message,
      });

      return { formError: getTaskMutationErrorMessage(error) };
    }
  } catch (error) {
    console.error(
      "Unexpected error while creating a task",
      error instanceof Error ? error.message : "Unknown error",
    );

    return {
      formError:
        "We couldn't create the task. Check your connection and try again.",
    };
  }

  revalidatePath(`/teams/${projectTeamId}/projects/${projectId}`);
  revalidatePath(`/teams/${projectTeamId}`);
  revalidatePath("/dashboard");

  return { success: true };
}

function getTaskMutationErrorMessage(error: {
  code?: string;
  message?: string;
}): string {
  const message = error.message?.toLowerCase() ?? "";

  if (message.includes("not authenticated") || message.includes("jwt")) {
    return "Your session expired. Sign in again and retry.";
  }

  if (message.includes("milestone") && message.includes("does not belong")) {
    return "That milestone isn't available for this project. Refresh the page and choose another.";
  }

  if (message.includes("assignee") && message.includes("is not a member")) {
    return "That assignee isn't a member of this team. Refresh the page and choose another.";
  }

  if (message.includes("project") && message.includes("does not exist")) {
    return "This project no longer exists. Refresh the page and try again.";
  }

  if (
    error.code === "42501" ||
    message.includes("row-level security") ||
    message.includes("permission denied")
  ) {
    return "You don't have permission to add tasks to this project. Ask a team owner for access.";
  }

  if (
    error.code === "23514" ||
    message.includes("tasks_title_check")
  ) {
    if (message.includes("title")) {
      return "That task title isn't valid. Use 1 to 120 characters.";
    }

    return "Some task details aren't valid. Check the form and try again.";
  }

  if (error.code === "23503" || message.includes("foreign key")) {
    return "The selected project, milestone, or assignee is no longer available. Refresh the page and try again.";
  }

  if (error.code === "23502" || message.includes("null value")) {
    return "Task title is required.";
  }

  if (
    error.code === "22P02" ||
    message.includes("invalid input value for enum")
  ) {
    return "That priority isn't valid. Choose low, medium, or high.";
  }

  return "We couldn't create the task. Please try again.";
}
