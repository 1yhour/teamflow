import { CircleAlert, ClipboardList } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { getDueState } from "@/lib/dates";
import { cn } from "@/lib/utils";

import type {
  DashboardTask,
  TaskPriority,
  TaskStatus,
} from "@/lib/dashboard/types";

const PRIORITY_META: Record<
  TaskPriority,
  { label: string; variant: "danger" | "warning" | "neutral" }
> = {
  high: { label: "High", variant: "danger" },
  medium: { label: "Medium", variant: "warning" },
  low: { label: "Low", variant: "neutral" },
};

const STATUS_META: Record<
  TaskStatus,
  { label: string; variant: "neutral" | "info" | "success" }
> = {
  todo: { label: "To Do", variant: "neutral" },
  in_progress: { label: "In Progress", variant: "info" },
  done: { label: "Done", variant: "success" },
};

interface TaskTableProps {
  tasks: DashboardTask[];
  today: string;
  emptyMessage: string;
}

export function TaskTable({ tasks, today, emptyMessage }: TaskTableProps) {
  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
        <span className="flex size-10 items-center justify-center rounded-lg bg-primary-soft text-primary-strong">
          <ClipboardList aria-hidden="true" className="size-5" />
        </span>
        <p className="text-body-tight text-foreground-secondary">
          {emptyMessage}
        </p>
      </div>
    );
  }

  return (
    <div>
      <div
        aria-hidden="true"
        className="grid grid-cols-12 gap-3 bg-background px-6 py-3 text-xs leading-4 font-medium tracking-[0.1px] text-foreground-secondary max-md:hidden"
      >
        <span className="col-span-5">Task &amp; Project</span>
        <span className="col-span-2">Priority</span>
        <span className="col-span-3">Status</span>
        <span className="col-span-2 text-right">Due Date</span>
      </div>

      <ul aria-label="My tasks" className="border-t border-border">
        {tasks.map((task) => {
          const due = getDueState(task.dueDate, task.status, today);
          const priority = PRIORITY_META[task.priority] ?? PRIORITY_META.medium;
          const status = STATUS_META[task.status];
          const isDone = task.status === "done";
          const isOverdue = due.kind === "overdue";

          return (
            <li
              key={task.id}
              className="grid grid-cols-2 gap-x-3 gap-y-3 border-b border-border px-4 py-4 last:border-b-0 md:grid-cols-12 md:items-center md:gap-3 md:px-6"
            >
              <div className="col-span-2 md:col-span-5">
                <div className="flex items-start gap-2">
                  {isOverdue ? (
                    <CircleAlert
                      aria-hidden="true"
                      className="mt-0.5 size-4 shrink-0 text-danger"
                    />
                  ) : null}
                  <div className="min-w-0 space-y-1">
                    <p
                      className={cn(
                        "text-sm leading-5 font-semibold text-foreground",
                        isDone && "text-foreground-secondary line-through",
                      )}
                    >
                      {task.title}
                    </p>
                    <p className="truncate text-body-tight text-foreground-secondary">
                      {task.projectName} · {task.teamName}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 md:contents">
                <div className="md:col-span-2">
                  <span className="sr-only md:hidden">Priority: </span>
                  <Badge variant={priority.variant} className="rounded-md">
                    {priority.label}
                  </Badge>
                </div>

                <div className="md:col-span-3">
                  <span className="sr-only md:hidden">Status: </span>
                  <Badge variant={status.variant} className="rounded-md">
                    {status.label}
                  </Badge>
                </div>

                <div className="md:col-span-2 md:text-right">
                  <span className="sr-only md:hidden">Due date: </span>
                  <DueLabel due={due} />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function DueLabel({
  due,
}: {
  due: ReturnType<typeof getDueState>;
}) {
  if (due.kind === "overdue") {
    return (
      <span className="text-xs leading-4 font-medium whitespace-nowrap text-danger">
        {due.label}
      </span>
    );
  }

  if (due.kind === "today") {
    return (
      <span className="text-xs leading-4 font-medium whitespace-nowrap text-due-today">
        {due.label}
      </span>
    );
  }

  return (
    <span className="text-body-tight whitespace-nowrap text-foreground-secondary">
      {due.label}
    </span>
  );
}
