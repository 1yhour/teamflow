import { ShieldCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";

import type { TeamRole } from "../types";

interface TeamMembersCalloutProps {
  role: TeamRole;
}

/**
 * Explains the role rules on the member page. The role is always written out
 * in the badge, so colour is reinforcement rather than the only signal.
 */
export function TeamMembersCallout({ role }: TeamMembersCalloutProps) {
  return (
    <section
      aria-label="Team role rules"
      className="flex flex-col gap-3 rounded-xl border border-border bg-card px-[21px] py-[17px] md:flex-row md:items-center md:justify-between"
    >
      <div className="flex items-start gap-3 md:items-center">
        <ShieldCheck
          aria-hidden="true"
          className="mt-0.5 size-5 shrink-0 text-primary md:mt-0"
        />
        <p className="text-body-tight text-foreground-secondary">
          Only{" "}
          <strong className="font-semibold text-foreground">Owners</strong>{" "}
          can invite members or change roles. An Owner must transfer ownership
          before leaving the team.
        </p>
      </div>
      <Badge
        variant={role === "owner" ? "primary" : "neutral"}
        className="h-5 shrink-0 self-start rounded-md px-2 text-xs leading-4 font-medium tracking-[0.1px] md:self-auto"
      >
        Your role: {role === "owner" ? "Owner" : "Member"}
      </Badge>
    </section>
  );
}
