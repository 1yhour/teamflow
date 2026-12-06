import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

import type { TeamRole } from "../types";

interface TeamRoleBadgeProps {
  role: TeamRole;
  className?: string;
}

/**
 * Owner / Member pill. The role is always conveyed by the text, never by
 * colour alone; the Badge variants supply the Figma soft surfaces.
 */
export function TeamRoleBadge({ role, className }: TeamRoleBadgeProps) {
  return (
    <Badge
      variant={role === "owner" ? "primary" : "neutral"}
      className={cn(
        "h-5 shrink-0 rounded-md px-2 text-xs leading-4 font-medium tracking-[0.1px]",
        className,
      )}
    >
      {role === "owner" ? "Owner" : "Member"}
    </Badge>
  );
}
