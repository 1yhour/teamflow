import {
  ClipboardClock,
  ClipboardList,
  CircleCheckBig,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

import type { DashboardStats } from "@/lib/dashboard/types";

interface DashboardStatsProps {
  stats: DashboardStats;
  teamCount: number;
}

interface StatCard {
  id: string;
  label: string;
  value: number;
  icon: LucideIcon;
  iconClassName: string;
  valueClassName?: string;
  sub: ReactNode;
}

function teamLabel(count: number): string {
  return `${count} ${count === 1 ? "team" : "teams"}`;
}

export function DashboardStats({ stats, teamCount }: DashboardStatsProps) {
  const cards: StatCard[] = [
    {
      id: "open",
      label: "Total open",
      value: stats.open,
      icon: ClipboardList,
      iconClassName: "bg-primary-soft text-primary-strong",
      sub: (
        <span className="text-body-tight text-foreground-secondary">
          Across {teamLabel(teamCount)}
        </span>
      ),
    },
    {
      id: "in-progress",
      label: "In Progress",
      value: stats.inProgress,
      icon: ClipboardClock,
      iconClassName: "bg-info-surface text-info-strong",
      sub: (
        <span className="text-body-tight text-foreground-secondary">
          {stats.dueThisWeek} due this week
        </span>
      ),
    },
    {
      id: "completed",
      label: "Completed",
      value: stats.completed,
      icon: CircleCheckBig,
      iconClassName: "bg-success-surface text-success-strong",
      sub: (
        <span className="text-body-tight font-medium text-positive">
          +{stats.completedThisWeek} this week
        </span>
      ),
    },
    {
      id: "overdue",
      label: "Overdue",
      value: stats.overdue,
      icon: TriangleAlert,
      iconClassName: "bg-danger-surface text-danger-strong",
      valueClassName: stats.overdue > 0 ? "text-danger" : undefined,
      sub:
        stats.overdue > 0 ? (
          <Badge variant="danger" className="rounded-md">
            Needs attention
          </Badge>
        ) : (
          <Badge variant="success" className="rounded-md">
            All caught up
          </Badge>
        ),
    },
  ];

  return (
    <section
      aria-label="Your task summary"
      className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <Card
            key={card.id}
            className="gap-0 rounded-xl py-0 shadow-stat [--card-spacing:0px]"
          >
            <div className="p-[21px]">
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs leading-4 font-medium tracking-[0.1px] text-foreground-secondary">
                  {card.label}
                </p>
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-lg",
                    card.iconClassName,
                  )}
                >
                  <Icon aria-hidden="true" className="size-[18px]" />
                </span>
              </div>

              <div className="mt-3 flex items-end justify-between gap-3">
                <p
                  className={cn(
                    "text-2xl leading-8 font-semibold text-foreground",
                    card.valueClassName,
                  )}
                >
                  {card.value}
                </p>
                <div className="pb-0.5 text-right">{card.sub}</div>
              </div>
            </div>
          </Card>
        );
      })}
    </section>
  );
}
