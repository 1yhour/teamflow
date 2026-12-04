"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  AlertCircle,
  Check,
  ChevronsUpDown,
  LayoutGrid,
  Plus,
  Users,
} from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

import type { TeamSummary } from "../types";

interface TeamSwitcherProps {
  teams: TeamSummary[];
  error: string | null;
}

export function TeamSwitcher({ teams, error }: TeamSwitcherProps) {
  const pathname = usePathname();
  const router = useRouter();

  // The URL is the source of truth for the current team, so a direct link,
  // refresh, or back/forward navigation all stay in sync without global state.
  const activeTeam = teams.find(
    (team) =>
      pathname === `/teams/${team.id}` ||
      pathname.startsWith(`/teams/${team.id}/`),
  );

  const isTeamsIndex = pathname === "/teams";
  const currentLabel = error
    ? "Teams unavailable"
    : teams.length === 0
      ? "No teams"
      : activeTeam
        ? activeTeam.name
        : isTeamsIndex
          ? "All teams"
          : "Select team";

  function navigate(href: string) {
    router.push(href);
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Switch team. Current: ${currentLabel}`}
        title={`Switch team (${currentLabel})`}
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "max-w-44 gap-2 px-2.5 max-sm:w-9 max-sm:px-0 sm:justify-between",
        )}
      >
        <Users
          aria-hidden="true"
          className="size-4 shrink-0 text-foreground-secondary"
        />
        <span className="min-w-0 truncate text-left max-sm:hidden">
          {currentLabel}
        </span>
        <ChevronsUpDown
          aria-hidden="true"
          className="size-3.5 shrink-0 text-foreground-secondary max-sm:hidden"
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="start"
        sideOffset={8}
        className="w-72 max-w-[calc(100vw-2rem)]"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel>Your teams</DropdownMenuLabel>
          {error ? (
            <DropdownMenuItem disabled className="gap-2">
              <AlertCircle aria-hidden="true" />
              Couldn&apos;t load teams
            </DropdownMenuItem>
          ) : teams.length === 0 ? (
            <DropdownMenuItem disabled className="gap-2">
              <Users aria-hidden="true" />
              You are not in a team yet
            </DropdownMenuItem>
          ) : (
            teams.map((team) => {
              const isActive = activeTeam?.id === team.id;

              return (
                <DropdownMenuItem
                  key={team.id}
                  onClick={() => navigate(`/teams/${team.id}`)}
                  aria-current={isActive ? "page" : undefined}
                  className="gap-2"
                >
                  <span className="flex size-4 shrink-0 items-center justify-center">
                    {isActive ? <Check aria-hidden="true" /> : null}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{team.name}</span>
                  <DropdownMenuShortcut>
                    {team.role === "owner" ? "Owner" : "Member"}
                  </DropdownMenuShortcut>
                </DropdownMenuItem>
              );
            })
          )}
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        {error ? (
          <DropdownMenuItem
            onClick={() => navigate("/teams")}
            className="gap-2"
          >
            <AlertCircle aria-hidden="true" />
            Try again
          </DropdownMenuItem>
        ) : null}

        <DropdownMenuItem onClick={() => navigate("/teams")} className="gap-2">
          <LayoutGrid aria-hidden="true" />
          <span>All teams</span>
          {isTeamsIndex ? <Check aria-hidden="true" className="ml-auto" /> : null}
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => navigate("/teams/new")}
          className="gap-2"
        >
          <Plus aria-hidden="true" />
          New team
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
