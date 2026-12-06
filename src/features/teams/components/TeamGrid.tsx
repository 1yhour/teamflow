import type { TeamCardSummary } from "../types";
import { TeamCard, type TeamTileVariant } from "./TeamCard";

interface TeamGridProps {
  teams: TeamCardSummary[];
  activeTeamId: string | null;
}

/**
 * The active team gets the filled primary tile; the rest alternate between
 * the soft primary and neutral tiles, matching the Figma card variants.
 */
export function TeamGrid({ teams, activeTeamId }: TeamGridProps) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {teams.map((team, index) => {
        const isActive = team.id === activeTeamId;
        const alternativeRank = teams
          .slice(0, index)
          .filter((candidate) => candidate.id !== activeTeamId).length;
        const tileVariant: TeamTileVariant = isActive
          ? "primary"
          : alternativeRank % 2 === 0
            ? "soft"
            : "neutral";

        return (
          <TeamCard key={team.id} team={team} tileVariant={tileVariant} />
        );
      })}
    </div>
  );
}
