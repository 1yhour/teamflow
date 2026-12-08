"use server";

import { revalidatePath } from "next/cache";

import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

import { isTeamId } from "./server";
import type {
  CreateTeamState,
  ResetInviteCodeResult,
  TeamMemberActionResult,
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
 * Transfers ownership through the database RPC. The function checks that the
 * caller is an owner, that the target is a member, and that the target is not
 * the caller. It then promotes the target, demotes the caller, and updates
 * teams.owner_id in one transaction.
 */
export async function transferTeamOwnership(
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

    const { error } = await supabase.rpc("transfer_ownership", {
      _team_id: teamId,
      _new_owner: memberId,
    });

    if (error) {
      console.error("Failed to transfer team ownership", {
        teamId,
        memberId,
        code: error.code,
        message: error.message,
      });

      return { error: getTeamMemberErrorMessage(error, "transfer") };
    }

    revalidateTeamMemberPaths(teamId);

    return { error: null };
  } catch (error) {
    console.error(
      "Unexpected error while transferring team ownership",
      error instanceof Error ? error.message : "Unknown error",
    );

    return {
      error:
        "We couldn't transfer ownership. Check your connection and try again.",
    };
  }
}

/**
 * Removes a member through the RPC. The database refuses to remove an owner
 * and refuses a non-owner caller, even if this action is invoked directly.
 */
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

    const { error } = await supabase.rpc("remove_team_member", {
      _team_id: teamId,
      _member_id: memberId,
    });

    if (error) {
      console.error("Failed to remove a team member", {
        teamId,
        memberId,
        code: error.code,
        message: error.message,
      });

      return { error: getTeamMemberErrorMessage(error, "remove") };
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

/**
 * Leaves the current user's team through the RPC. Owners are rejected here
 * and by the database until they transfer ownership.
 */
export async function leaveTeam(
  teamId: string,
): Promise<TeamMemberActionResult> {
  if (!isTeamId(teamId)) {
    return { error: "Invalid team." };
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

    const { error } = await supabase.rpc("leave_team", {
      _team_id: teamId,
    });

    if (error) {
      console.error("Failed to leave a team", {
        teamId,
        code: error.code,
        message: error.message,
      });

      return { error: getTeamMemberErrorMessage(error, "leave") };
    }

    revalidateTeamMemberPaths(teamId);

    return { error: null };
  } catch (error) {
    console.error(
      "Unexpected error while leaving a team",
      error instanceof Error ? error.message : "Unknown error",
    );

    return {
      error: "We couldn't leave this team. Check your connection and try again.",
    };
  }
}

function revalidateTeamMemberPaths(teamId: string) {
  revalidatePath(`/teams/${teamId}/settings`);
  revalidatePath(`/teams/${teamId}`);
  revalidatePath("/teams");
  revalidatePath("/dashboard");
}

function getTeamMemberErrorMessage(
  error: { code?: string; message?: string },
  action: "transfer" | "remove" | "leave",
): string {
  const message = error.message?.toLowerCase() ?? "";

  if (message.includes("not authenticated") || message.includes("jwt")) {
    return "Your session expired. Sign in again and retry.";
  }

  if (
    message.includes("transfer ownership before leaving") ||
    message.includes("owners must transfer ownership") ||
    message.includes("only members can be removed") ||
    message.includes("at least one owner") ||
    message.includes("last owner")
  ) {
    return "Owners must transfer ownership before leaving the team.";
  }

  if (
    message.includes("only the owner") ||
    message.includes("only the team owner")
  ) {
    return action === "leave"
      ? "Only an owner can transfer ownership before you can leave."
      : "Only the team owner can manage members.";
  }

  if (message.includes("choose another member")) {
    return "Choose another member as the new owner.";
  }

  if (message.includes("new owner must be a member")) {
    return "That person is no longer a member of this team.";
  }

  if (message.includes("not a member of this team")) {
    return "You are no longer a member of this team.";
  }

  if (
    error.code === "42501" ||
    message.includes("permission denied") ||
    message.includes("row-level security")
  ) {
    return action === "leave"
      ? "You can't leave this team right now. Try again."
      : "Only the team owner can manage members.";
  }

  if (message.includes("identity cannot be changed")) {
    return "That membership can't be changed.";
  }

  if (error.code === "23514") {
    return "That role isn't valid.";
  }

  switch (action) {
    case "transfer":
      return "We couldn't transfer ownership. Please try again.";
    case "remove":
      return "We couldn't remove that member. Please try again.";
    case "leave":
      return "We couldn't leave this team. Please try again.";
  }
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
