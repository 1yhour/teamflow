import Link from "next/link";
import { TriangleAlert, Users } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

import { RetryButton } from "./RetryButton";

export function TeamCreatedNotice() {
  return (
    <div
      role="status"
      className="rounded-lg border border-success-border bg-success-soft px-4 py-3 text-sm leading-5 text-success"
    >
      <span className="font-medium">Team created.</span> You&apos;re the owner
      — invite teammates from the team settings.
    </div>
  );
}

export function NoTeamsState() {
  return (
    <Card className="rounded-xl py-0 shadow-panel [--card-spacing:0px]">
      <div className="flex flex-col items-center gap-4 px-6 py-16 text-center">
        <span className="flex size-12 items-center justify-center rounded-lg bg-primary-soft text-primary-strong">
          <Users aria-hidden="true" className="size-6" />
        </span>

        <div className="space-y-1">
          <h2 className="text-base leading-6 font-semibold tracking-[-0.1px] text-foreground">
            Create your first team
          </h2>
          <p className="mx-auto max-w-md text-body-tight text-foreground-secondary">
            Teams hold your projects, tasks, and teammates. Create one to start
            tracking work together.
          </p>
        </div>

        <Link
          href="/teams/new"
          className={buttonVariants({ className: "rounded-lg" })}
        >
          Create team
        </Link>
      </div>
    </Card>
  );
}

interface DashboardErrorStateProps {
  message: string;
}

export function DashboardErrorState({ message }: DashboardErrorStateProps) {
  return (
    <Card
      role="alert"
      className="rounded-xl py-0 shadow-panel [--card-spacing:0px]"
    >
      <div className="flex flex-col items-center gap-4 px-6 py-16 text-center">
        <span className="flex size-12 items-center justify-center rounded-lg bg-danger-surface text-danger-strong">
          <TriangleAlert aria-hidden="true" className="size-6" />
        </span>

        <div className="space-y-1">
          <h2 className="text-base leading-6 font-semibold tracking-[-0.1px] text-foreground">
            We couldn&apos;t load your dashboard
          </h2>
          <p className="mx-auto max-w-md text-body-tight text-foreground-secondary">
            {message}
          </p>
        </div>

        <RetryButton />
      </div>
    </Card>
  );
}
