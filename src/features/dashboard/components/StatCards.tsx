import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

import type { DashboardStat } from "../types";

interface StatCardsProps {
  stats: DashboardStat[];
}

export function StatCards({ stats }: StatCardsProps) {
  return (
    <section
      aria-label="Workspace summary"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {stats.map((stat) => (
        <Card
          key={stat.id}
          className="gap-2 rounded-xl shadow-1 [--card-spacing:--spacing(5)]"
        >
          <CardContent className="space-y-2">
            <p className="text-xs font-medium text-foreground-secondary">
              {stat.label}
            </p>
            <div className="flex min-h-8 items-center justify-between gap-3">
              <p className="text-2xl leading-8 font-semibold tracking-tight text-foreground">
                {stat.value}
              </p>
              {stat.pill ? (
                <Badge variant={stat.pill.tone} className="rounded-md">
                  {stat.pill.label}
                </Badge>
              ) : stat.meta ? (
                <span className="text-right text-xs font-medium text-foreground-secondary">
                  {stat.meta}
                </span>
              ) : null}
            </div>
          </CardContent>
        </Card>
      ))}
    </section>
  );
}
