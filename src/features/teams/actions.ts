"use server";

import { revalidatePath } from "next/cache";

import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

import { isTeamId } from "./server";
import type {
  CreateTeamState,
  ResetInviteCodeResult,
  TeamMemberActionResult,
  TeamRole,
} from "./types";
import {
  normalizeTeamDescription,
  normalizeTeamName,
  validateTeamDescription,
  validateTeamName,
} from "./validation";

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

  const rawDescription = formData.get("description");
  const description = normalizeTeamDescription(
    typeof rawDescription === "string" ? rawDescription : "",
  );
  const descriptionError = validateTeamDescription(description);

  if (descriptionError) {
    return { fieldErrors: { description: descriptionError } };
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
      .insert({ name, description, owner_id: userId });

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

  // The new membership has the newest joined_at, so it becomes the active
  // team on /teams and the shell's current team. The dialog closes itself and
  // refreshes the route after this resolves.
  revalidatePath("/teams");
  revalidatePath("/dashboard");

  return { success: true };
}

/**
 * Rotates the invite code through the database function. The function is
 * security definer and re-checks is_team_owner(), so this action deliberately
 * does not trust a role passed from the browser.
 */
export async function resetInviteCode(
  teamId: string,
): Promise<ResetInviteCodeResult> {
  if (!isTeamId(teamId)) {
    return { inviteCode: null, error: "Invalid team." };
  }

  if (!isSupabaseConfigured()) {
    return {
      inviteCode: null,
      error:
        "The invite link is unavailable because Supabase is not configured. Add the environment variables and restart the server.",
    };
  }

  try {
    const supabase = await createClient();
    const { data: claims, error: claimsError } = await supabase.auth.getClaims();
    const userId = claims?.claims?.sub;

    if (claimsError || !userId) {
      return {
        inviteCode: null,
        error: "Your session expired. Sign in again and retry.",
      };
    }

    const { data, error } = await supabase.rpc("reset_invite_code", {
      _team_id: teamId,
    });

    if (error) {
      console.error("Failed to reset a team invite code", {
        teamId,
        code: error.code,
        message: error.message,
      });

      return {
        inviteCode: null,
        error: getResetInviteCodeErrorMessage(error),
      };
    }

    if (typeof data !== "string" || !data) {
      console.error("reset_invite_code returned an unexpected value", data);

      return {
        inviteCode: null,
        error: "We couldn't reset the invite link. Please try again.",
      };
    }

    revalidatePath(`/teams/${teamId}/settings`);
    revalidatePath(`/teams/${teamId}`);

    return { inviteCode: data, error: null };
  } catch (error) {
    console.error(
      "Unexpected error while resetting a team invite code",
      error instanceof Error ? error.message : "Unknown error",
    );

    return {
      inviteCode: null,
      error: "We couldn't reset the invite link. Check your connection and try again.",
    };
  }
}

/**
 * Role changes go through the table update policy, but this explicit owner
 * check keeps the action honest and gives non-owners a clear message. The
 * deferred database trigger remains the authority for the last-owner rule.
 */
export async function changeTeamMemberRole(
  teamId: string,
  memberId: string,
  role: TeamRole,
): Promise<TeamMemberActionResult> {
  if (!isTeamId(teamId) || !isTeamId(memberId) || !isTeamRole(role)) {
    return { error: "Invalid member details." };
  }

  if (!isSupabaseConfigured()) {
    return {
      error:
        "Team members are unavailable because Supabase is not configured. Add the environment variables and restart the server.",
    };
  }

  try {
    const supabase = await createClient();
    const { data: claims, error: claimsError } = await supabase.auth.getClaims();
    const userId = claims?.claims?.sub;

    if (claimsError || !userId) {
      return { error: "Your session expired. Sign in again and retry." };
    }

    const ownerError = await checkIsTeamOwner(supabase, teamId);

    if (ownerError) {
      return { error: ownerError };
    }

    const { data, error } = await supabase
      .from("team_members")
      .update({ role })
      .eq("team_id", teamId)
      .eq("user_id", memberId)
      .select("user_id")
      .maybeSingle();

    if (error) {
      console.error("Failed to change a team member role", {
        teamId,
        memberId,
        code: error.code,
        message: error.message,
      });

      return { error: getTeamMemberErrorMessage(error, "role") };
    }

    if (!data) {
      return { error: "We couldn't update that member. Try again." };
    }

    revalidateTeamMemberPaths(teamId);

    return { error: null };
  } catch (error) {
    console.error(
      "Unexpected error while changing a team member role",
      error instanceof Error ? error.message : "Unknown error",
    );

    return {
      error: "We couldn't update that member. Check your connection and try again.",
    };
  }
}

export async function removeTeamMember(
  teamId: string,
  memberId: string,
): Promise<TeamMemberActionResult> {
  if (!isTeamId(teamId) || !isTeamId(memberId)) {
    return { error: "Invalid member details." };
  }

  if (!isSupabaseConfigured()) {
    return {
      error:
        "Team members are unavailable because Supabase is not configured. Add the environment variables and restart the server.",
    };
  }

  try {
    const supabase = await createClient();
    const { data: claims, error: claimsError } = await supabase.auth.getClaims();
    const userId = claims?.claims?.sub;

    if (claimsError || !userId) {
      return { error: "Your session expired. Sign in again and retry." };
    }

    const ownerError = await checkIsTeamOwner(supabase, teamId);

    if (ownerError) {
      return { error: ownerError };
    }

    const { data, error } = await supabase
      .from("team_members")
      .delete()
      .eq("team_id", teamId)
      .eq("user_id", memberId)
      .select("user_id")
      .maybeSingle();

    if (error) {
      console.error("Failed to remove a team member", {
        teamId,
        memberId,
        code: error.code,
        message: error.message,
      });

      return { error: getTeamMemberErrorMessage(error, "remove") };
    }

    if (!data) {
      return { error: "We couldn't remove that member. Try again." };
    }

    revalidateTeamMemberPaths(teamId);

    return { error: null };
  } catch (error) {
    console.error(
      "Unexpected error while removing a team member",
      error instanceof Error ? error.message : "Unknown error",
    );

    return {
      error: "We couldn't remove that member. Check your connection and try again.",
    };
  }
}

async function checkIsTeamOwner(
  supabase: Awaited<ReturnType<typeof createClient>>,
  teamId: string,
): Promise<string | null> {
  const { data, error } = await supabase.rpc("is_team_owner", {
    _team_id: teamId,
  });

  if (error) {
    console.error("Failed to verify team ownership", {
      teamId,
      code: error.code,
      message: error.message,
    });

    return "We couldn't verify your team permissions. Try again.";
  }

  if (!data) {
    return "Only the team owner can manage members.";
  }

  return null;
}

function revalidateTeamMemberPaths(teamId: string) {
  revalidatePath(`/teams/${teamId}/settings`);
  revalidatePath(`/teams/${teamId}`);
}

function isTeamRole(value: string): value is TeamRole {
  return value === "owner" || value === "member";
}

function getTeamMemberErrorMessage(
  error: { code?: string; message?: string },
  action: "role" | "remove",
): string {
  const message = error.message?.toLowerCase() ?? "";

  if (
    message.includes("at least one owner") ||
    message.includes("last owner")
  ) {
    return "A team must keep at least one owner.";
  }

  if (
    error.code === "42501" ||
    message.includes("permission denied") ||
    message.includes("row-level security")
  ) {
    return "Only the team owner can manage members.";
  }

  if (message.includes("identity cannot be changed")) {
    return "That membership can't be changed.";
  }

  if (error.code === "23514") {
    return "That role isn't valid.";
  }

  return action === "role"
    ? "We couldn't update that member. Please try again."
    : "We couldn't remove that member. Please try again.";
}

function getResetInviteCodeErrorMessage(error: {
  code?: string;
  message?: string;
}): string {
  const message = error.message?.toLowerCase() ?? "";

  if (
    error.code === "42501" ||
    message.includes("only the owner") ||
    message.includes("permission denied")
  ) {
    return "Only the team owner can reset the invite link.";
  }

  if (message.includes("not authenticated") || message.includes("jwt")) {
    return "Your session expired. Sign in again and retry.";
  }

  return "We couldn't reset the invite link. Please try again.";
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
      return "That team name isn't valid. Use 2 to 40 characters.";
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
    return "That team name isn't valid. Use 2 to 40 characters.";
  }

  return "We couldn't create the team. Please try again.";
}
