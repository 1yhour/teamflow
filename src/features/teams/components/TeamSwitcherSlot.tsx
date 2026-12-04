import { getCurrentUser } from "@/features/auth/server";

import { getUserTeamsResult } from "../server";
import { TeamSwitcher } from "./TeamSwitcher";

export async function TeamSwitcherSlot() {
  const user = await getCurrentUser();

  if (!user) {
    return null;
  }

  const { teams, error } = await getUserTeamsResult(user.id);

  return <TeamSwitcher teams={teams} error={error} />;
}

export function TeamSwitcherSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="h-8 w-36 animate-pulse rounded-md border border-border bg-muted max-sm:w-9"
    />
  );
}
