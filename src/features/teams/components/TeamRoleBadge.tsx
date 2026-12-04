import { cn } from "@/lib/utils";

import type { TeamRole } from "../types";

interface TeamRoleBadgeProps {
  role: TeamRole;
  className?: string;
}

export function TeamRoleBadge({ role, className }: TeamRoleBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex h-6 shrink-0 items-center rounded-full px-2 text-xs font-medium",
        role === "owner"
          ? "bg-primary-soft text-primary"
          : "bg-surface-muted text-foreground-strong-secondary",
        className,
      )}
    >
      {role === "owner" ? "Owner" : "Member"}
    </span>
  );
}
