import type { DashboardData } from "@/lib/dashboard/types";

import { DashboardStats } from "./DashboardStats";
import { MyTasksCard } from "./MyTasksCard";
import { TeamOverview } from "./TeamOverview";
import { UpcomingDeadlines } from "./UpcomingDeadlines";

interface DashboardContentProps {
  data: DashboardData;
}

export function DashboardContent({ data }: DashboardContentProps) {
  return (
    <div className="space-y-6">
      <DashboardStats stats={data.stats} teamCount={data.teams.length} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <MyTasksCard tasks={data.tasks} today={data.today} />
        </div>

        <div className="space-y-6">
          <UpcomingDeadlines tasks={data.tasks} today={data.today} />
          <TeamOverview teams={data.teams} />
        </div>
      </div>
    </div>
  );
}
