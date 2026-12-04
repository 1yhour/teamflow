"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

import type { CreateTeamState } from "./types";
import { normalizeTeamName, validateTeamName } from "./validation";

const DASHBOARD_PATH = "/dashboard";

export async function createTeam(
  _previousState: CreateTeamState,
  formData: FormData,
): Promise<CreateTeamState> {
  if (!isSupabaseConfigured()) {
    return {
      formError:
        "Supabase is not configured. Add the environment variables and restart the server.",
    };
  }

  const rawName = formData.get("name");

  if (typeof rawName !== "string") {
    return { fieldErrors: { name: "Team name is required." } };
  }

  const name = normalizeTeamName(rawName);
  const nameError = validateTeamName(name);

  if (nameError) {
    return { fieldErrors: { name: nameError } };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getClaims();
    const userId = data?.claims?.sub;

    if (error || !userId) {
      return { formError: "Your session expired. Sign in again and retry." };
    }

    // The on_team_created trigger inserts the owner membership in the same
    // transaction. Never insert into team_members from the app: RLS and the
    // table grants intentionally forbid it.
    const { error: insertError } = await supabase
      .from("teams")
      .insert({ name, owner_id: userId });

    if (insertError) {
      console.error("Failed to create a team", {
        code: insertError.code,
        message: insertError.message,
      });

      return { formError: getCreateTeamErrorMessage(insertError) };
    }
  } catch (error) {
    console.error(
      "Unexpected error while creating a team",
      error instanceof Error ? error.message : "Unknown error",
    );

    return {
      formError:
        "We couldn't create the team. Check your connection and try again.",
    };
  }

  revalidatePath(DASHBOARD_PATH);
  redirect(`${DASHBOARD_PATH}?created=1`);
}

function getCreateTeamErrorMessage(error: {
  code?: string;
  message?: string;
}): string {
  const message = error.message?.toLowerCase() ?? "";

  switch (error.code) {
    case "42501":
      return "You don't have permission to create a team. Sign in again and retry.";
    case "23514":
      return "That team name isn't valid. Use 2 to 80 characters.";
    case "23503":
      return "Your profile isn't ready yet. Sign out and back in, then retry.";
    case "23505":
      return "We couldn't create the team. Please try again.";
  }

  if (
    message.includes("row-level security") ||
    message.includes("permission denied") ||
    message.includes("unauthorized")
  ) {
    return "You don't have permission to create a team. Sign in again and retry.";
  }

  if (message.includes("name")) {
    return "That team name isn't valid. Use 2 to 80 characters.";
  }

  return "We couldn't create the team. Please try again.";
}
