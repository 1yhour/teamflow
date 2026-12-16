/**
 * Builds the public join URL shown in the Invite Members dialog.
 * The code is path-encoded so a legacy or hand-crafted code cannot break the
 * route, even though generated codes are lowercase hex.
 */
export function buildInviteUrl(origin: string, inviteCode: string): string {
  return `${origin.replace(/\/+$/, "")}/join/${encodeURIComponent(inviteCode)}`;
}
