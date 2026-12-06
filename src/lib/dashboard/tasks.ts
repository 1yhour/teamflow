import {
  addDays,
  getLocalDateOnly,
  isInCurrentWeek,
  isOverdue,
  isWithinNextDays,
} from "@/lib/dates";

import type { DashboardStats, DashboardTask } from "./types";

/**
 * Done rows always sit at the bottom. Open rows put overdue tasks first, then
 * sort by due date ascending; rows without a due date follow dated rows.
 */
export function sortDashboardTasks(
  tasks: DashboardTask[],
  today: string,
): DashboardTask[] {
  return [...tasks].sort((a, b) => {
    const aDone = a.status === "done";
    const bDone = b.status === "done";

    if (aDone !== bDone) {
      return aDone ? 1 : -1;
    }

    const aOverdue = isOverdue(a.dueDate, a.status, today);
    const bOverdue = isOverdue(b.dueDate, b.status, today);

    if (aOverdue !== bOverdue) {
      return aOverdue ? -1 : 1;
    }

    if (a.dueDate === b.dueDate) {
      return a.title.localeCompare(b.title);
    }

    if (!a.dueDate) {
      return 1;
    }

    if (!b.dueDate) {
      return -1;
    }

    return a.dueDate.localeCompare(b.dueDate);
  });
}

export function getUpcomingTasks(
  tasks: DashboardTask[],
  today: string,
  limit = 5,
): DashboardTask[] {
  return tasks
    .filter(
      (task) =>
        task.status !== "done" &&
        task.dueDate !== null &&
        isWithinNextDays(task.dueDate, today, 7),
    )
    .sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""))
    .slice(0, limit);
}

function completedInLastSevenDays(task: DashboardTask, today: string): boolean {
  if (task.status !== "done" || !task.completedAt) {
    return false;
  }

  const completedDate = getLocalDateOnly(new Date(task.completedAt));
  const windowStart = addDays(today, -6);

  return completedDate >= windowStart && completedDate <= today;
}

export function calculateDashboardStats(
  tasks: DashboardTask[],
  today: string,
): DashboardStats {
  const openTasks = tasks.filter((task) => task.status !== "done");

  return {
    open: openTasks.length,
    inProgress: tasks.filter((task) => task.status === "in_progress").length,
    dueThisWeek: tasks.filter(
      (task) =>
        task.status === "in_progress" &&
        task.dueDate !== null &&
        isInCurrentWeek(task.dueDate, today),
    ).length,
    completed: tasks.filter((task) => task.status === "done").length,
    completedThisWeek: tasks.filter((task) =>
      completedInLastSevenDays(task, today),
    ).length,
    overdue: openTasks.filter((task) =>
      isOverdue(task.dueDate, task.status, today),
    ).length,
  };
}
