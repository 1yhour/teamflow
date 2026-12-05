import { getCurrentUser } from "@/features/auth/server";

import { getUserTeamsResult } from "../server";
import { TeamSwitcher } from "./TeamSwitcher";

interface TeamSwitcherSlotProps {
  variant?: "compact" | "sidebar";
}

export async function TeamSwitcherSlot({
  variant = "compact",
}: TeamSwitcherSlotProps) {
  const user = await getCurrentUser();

  if (!user) {
    return null;
  }

  const { teams, error } = await getUserTeamsResult(user.id);

  return <TeamSwitcher teams={teams} error={error} variant={variant} />;
}

export function TeamSwitcherSkeleton({
  variant = "compact",
}: TeamSwitcherSlotProps) {
  if (variant === "sidebar") {
    return (
      <div
        aria-hidden="true"
        className="h-[54px] w-full animate-pulse rounded-lg border border-border bg-surface-muted"
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="h-8 w-36 animate-pulse rounded-md border border-border bg-muted max-sm:w-9"
    />
  );
}
