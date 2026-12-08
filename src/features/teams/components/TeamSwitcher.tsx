"use client";

import { usePathname, useRouter } from "next/navigation";
import { useRef } from "react";
import {
  AlertCircle,
  Check,
  ChevronsUpDown,
  LayoutGrid,
  Plus,
  Users,
} from "lucide-react";

import { TeamAvatar, getTeamInitials } from "@/components/shared/TeamAvatar";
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
import { useCreateTeamDialog } from "./CreateTeamDialogProvider";

interface TeamSwitcherProps {
  teams: TeamSummary[];
  error: string | null;
  variant?: "compact" | "sidebar";
}

export function TeamSwitcher({
  teams,
  error,
  variant = "compact",
}: TeamSwitcherProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { openCreateTeam } = useCreateTeamDialog();
  const switcherTriggerRef = useRef<HTMLButtonElement>(null);

  // The URL is the source of truth on team routes, so a direct link, refresh,
  // or back/forward navigation all stay in sync without global state.
  const activeTeam = teams.find(
    (team) =>
      pathname === `/teams/${team.id}` ||
      pathname.startsWith(`/teams/${team.id}/`),
  );

  const isTeamsIndex = pathname === "/teams";
  // On the dashboard, show the first team as the current workspace so the
  // shell keeps a team context (matching the Figma mock). Team routes still
  // use the URL as the source of truth.
  const currentTeam =
    activeTeam ?? (pathname === "/dashboard" ? teams[0] : undefined);
  const currentLabel = error
    ? "Teams unavailable"
    : teams.length === 0
      ? "No teams"
      : currentTeam
        ? currentTeam.name
        : isTeamsIndex
          ? "All teams"
          : "Select team";

  const secondaryLabel = error
    ? "Couldn't load teams"
    : teams.length === 0
      ? "Create or join a team"
      : currentTeam
        ? `${currentTeam.memberCount} member${currentTeam.memberCount === 1 ? "" : "s"}`
        : "Choose a workspace";

  function navigate(href: string) {
    router.push(href);
  }

  return (
    <DropdownMenu>
      {variant === "sidebar" ? (
        <DropdownMenuTrigger
          ref={switcherTriggerRef}
          aria-label={`Switch team. Current: ${getTeamInitials(currentTeam?.name ?? "TeamFlow")} ${currentLabel}, ${secondaryLabel}`}
          title={`Switch team (${currentLabel})`}
          className="flex w-full items-center gap-3 rounded-lg border border-border bg-background p-2 text-left transition hover:border-border-strong hover:bg-surface-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <TeamAvatar name={currentTeam?.name ?? "TeamFlow"} />{" "}
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-foreground">
              {currentLabel}
            </span>{" "}
            <span className="block truncate text-xs font-medium text-foreground-secondary">
              {secondaryLabel}
            </span>
          </span>
          <ChevronsUpDown
            aria-hidden="true"
            className="size-[18px] shrink-0 text-foreground-secondary"
          />
        </DropdownMenuTrigger>
      ) : (
        <DropdownMenuTrigger
          ref={switcherTriggerRef}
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
      )}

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
              const isActive = currentTeam?.id === team.id;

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
          onClick={() => openCreateTeam(switcherTriggerRef.current)}
          className="gap-2"
        >
          <Plus aria-hidden="true" />
          New team
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
