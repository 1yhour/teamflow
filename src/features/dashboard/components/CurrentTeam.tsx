import { UserAvatar } from "@/components/shared/UserAvatar";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

import type { DashboardMember } from "../types";

interface CurrentTeamProps {
  members: DashboardMember[];
}

export function CurrentTeam({ members }: CurrentTeamProps) {
  return (
    <Card className="gap-0 rounded-xl shadow-1 [--card-spacing:--spacing(6)]">
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base leading-6 font-semibold text-foreground">
            Current team
          </h2>
          <span className="text-xs font-medium text-foreground-secondary">
            {members.length} active
          </span>
        </div>

        <ul className="space-y-3">
          {members.map((member) => (
            <li
              key={member.id}
              className="flex items-center justify-between gap-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <UserAvatar
                  name={member.name}
                  seed={member.id}
                  size={32}
                  variant="soft"
                  tone={member.tone}
                />
                <div className="min-w-0">
                  <p className="truncate text-sm leading-5 font-semibold text-foreground">
                    {member.name}
                  </p>
                  <p className="truncate text-body-tight text-foreground-secondary">
                    {member.role}
                  </p>
                </div>
              </div>

              <span
                role="img"
                aria-label={member.online ? "Active" : "Offline"}
                className={cn(
                  "size-2 shrink-0 rounded-full",
                  member.online ? "bg-status-online" : "bg-status-offline",
                )}
              />
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
