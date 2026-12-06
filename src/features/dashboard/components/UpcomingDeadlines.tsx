import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { getUpcomingTasks } from "@/lib/dashboard/tasks";
import type { DashboardTask } from "@/lib/dashboard/types";
import { getDueState } from "@/lib/dates";

interface UpcomingDeadlinesProps {
  tasks: DashboardTask[];
  today: string;
}

export function UpcomingDeadlines({ tasks, today }: UpcomingDeadlinesProps) {
  const upcoming = getUpcomingTasks(tasks, today);

  return (
    <Card className="gap-0 rounded-xl py-0 shadow-panel [--card-spacing:0px]">
      <div className="flex flex-col gap-4 p-[25px]">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base leading-6 font-semibold tracking-[-0.1px] text-foreground">
            Upcoming deadlines
          </h2>
          <span className="text-xs leading-4 font-medium text-foreground-secondary">
            Next 7 days
          </span>
        </div>

        {upcoming.length === 0 ? (
          <p className="text-body-tight text-foreground-secondary">
            No deadlines in the next 7 days.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {upcoming.map((task) => {
              const due = getDueState(task.dueDate, task.status, today);

              return (
                <li
                  key={task.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm leading-5 font-semibold text-foreground">
                      {task.title}
                    </p>
                    <p className="truncate text-body-tight text-foreground-secondary">
                      {task.projectName}
                    </p>
                  </div>

                  {due.kind === "today" ? (
                    <Badge variant="warning" className="shrink-0 rounded-md">
                      Today
                    </Badge>
                  ) : (
                    <span className="shrink-0 text-xs leading-4 font-medium text-foreground-secondary">
                      {due.label}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Card>
  );
}
