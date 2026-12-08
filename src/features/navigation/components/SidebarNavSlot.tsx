import { getCurrentUser } from "@/features/auth/server";
import { getUserTeamsResult } from "@/features/teams/server";

import { SidebarNav } from "./SidebarNav";

/**
 * Supplies the "My Teams" count from the same cached query the team switcher
 * uses, so the shell adds no extra request.
 */
export async function SidebarNavSlot() {
  const user = await getCurrentUser();

  if (!user) {
    return <SidebarNav teams={null} />;
  }

  const { teams, error } = await getUserTeamsResult(user.id);

  return (
    <SidebarNav
      teams={
        error
          ? null
          : teams.map((team) => ({
              id: team.id,
              memberCount: team.memberCount,
            }))
      }
    />
  );
}
