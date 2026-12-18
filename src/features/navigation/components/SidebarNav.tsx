"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

import { MAIN_NAV_ITEMS, WORKSPACE_NAV_ITEMS } from "../nav-items";

function isActivePath(pathname: string, href: string): boolean {
  if (href === "/dashboard") {
    return pathname === "/dashboard";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SidebarNavSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-9 animate-pulse rounded-lg bg-surface-muted"
          />
        ))}
      </div>
      <div className="border-t border-border pt-4">
        <div className="mx-3 mb-3 h-3 w-24 animate-pulse rounded bg-surface-muted" />
        <div className="flex flex-col gap-1">
          <div className="h-9 animate-pulse rounded-lg bg-surface-muted" />
          <div className="h-9 animate-pulse rounded-lg bg-surface-muted" />
          <div className="h-9 animate-pulse rounded-lg bg-surface-muted" />
          <div className="h-9 animate-pulse rounded-lg bg-surface-muted" />
        </div>
      </div>
    </div>
  );
}

interface SidebarTeamSummary {
  id: string;
  memberCount: number;
}

interface SidebarNavProps {
  /**
   * The caller's teams with real member counts. Null while loading, on error,
   * or when signed out, so both counts disappear rather than showing a mock.
   */
  teams?: SidebarTeamSummary[] | null;
}

export function SidebarNav({ teams = null }: SidebarNavProps) {
  const pathname = usePathname();
  const activeTeamId = pathname.match(/^\/teams\/([^/]+)/)?.[1] ?? null;
  const teamCount = teams?.length ?? null;
  const activeMemberCount =
    teams?.find((team) => team.id === activeTeamId)?.memberCount ?? null;

  const workspaceHrefs = {
    teams: "/teams",
    projects: activeTeamId ? `/teams/${activeTeamId}/projects` : "/teams",
    members: activeTeamId ? `/teams/${activeTeamId}` : "/teams",
    settings: activeTeamId
      ? `/teams/${activeTeamId}/settings`
      : "/teams",
  } as const;

  function isWorkspaceItemActive(key: keyof typeof workspaceHrefs): boolean {
    if (key === "teams") {
      // A specific team page highlights "Current team members" instead, so
      // only the index lights up "My Teams".
      return pathname === "/teams";
    }

    if (!activeTeamId) {
      return false;
    }

    if (key === "projects") {
      const projectsHref = workspaceHrefs.projects;

      return (
        pathname === projectsHref || pathname.startsWith(`${projectsHref}/`)
      );
    }

    return pathname === workspaceHrefs[key];
  }

  function getWorkspaceCount(item: (typeof WORKSPACE_NAV_ITEMS)[number]) {
    if (item.key === "teams") {
      return teamCount ?? undefined;
    }

    if (item.key === "members") {
      return activeMemberCount ?? undefined;
    }

    return item.count;
  }

  return (
    <nav aria-label="Workspace" className="flex flex-col gap-4">
      <ul className="flex flex-col gap-1">
        {MAIN_NAV_ITEMS.map((item) => {
          const active = isActivePath(pathname, item.href);
          const Icon = item.icon;

          if (item.soon) {
            return (
              <li key={item.href}>
                <div
                  aria-disabled="true"
                  title="Coming soon"
                  className="flex h-9 cursor-default items-center gap-3 rounded-lg px-3 text-sm font-medium text-foreground-secondary"
                >
                  <Icon aria-hidden="true" className="size-5 shrink-0" />
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  <span className="sr-only">(coming soon)</span>
                  {item.badge ? (
                    <Badge variant="primary" className="rounded-md px-2">
                      {item.badge}
                    </Badge>
                  ) : null}
                </div>
              </li>
            );
          }

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-9 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  active
                    ? "bg-primary-soft text-primary-strong"
                    : "text-foreground-secondary hover:bg-surface-muted hover:text-foreground",
                )}
              >
                <Icon aria-hidden="true" className="size-5 shrink-0" />
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                {item.badge ? (
                  <Badge variant="primary" className="rounded-md px-2">
                    {item.badge}
                  </Badge>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="border-t border-border pt-4">
        <p className="px-3 pb-2 pt-1.5 text-xs font-medium tracking-[0.6px] text-foreground-secondary uppercase">
          Team workspace
        </p>
        <ul className="flex flex-col gap-1">
          {WORKSPACE_NAV_ITEMS.map((item) => {
            const href = workspaceHrefs[item.key];
            const active = isWorkspaceItemActive(item.key);
            const count = getWorkspaceCount(item);
            const Icon = item.icon;

            return (
              <li key={item.key}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    active
                      ? "bg-primary-soft text-primary-strong"
                      : "text-foreground-secondary hover:bg-surface-muted hover:text-foreground",
                  )}
                >
                  <Icon aria-hidden="true" className="size-5 shrink-0" />
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  {count ? (
                    <span
                      className={cn(
                        "text-xs font-medium",
                        active
                          ? "text-primary-strong"
                          : "text-foreground-secondary",
                      )}
                    >
                      {count}
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
