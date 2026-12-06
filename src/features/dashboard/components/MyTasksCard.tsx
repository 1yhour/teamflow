"use client";

import { useMemo, useState } from "react";

import { Card } from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { sortDashboardTasks } from "@/lib/dashboard/tasks";
import type { DashboardTask, TaskStatus } from "@/lib/dashboard/types";

import { TaskTable } from "./TaskTable";

type TaskFilter = "all" | TaskStatus;

const TABS: { value: TaskFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "todo", label: "To Do" },
  { value: "in_progress", label: "In Progress" },
  { value: "done", label: "Done" },
];

const ROW_LIMIT = 20;

interface MyTasksCardProps {
  tasks: DashboardTask[];
  today: string;
}

export function MyTasksCard({ tasks, today }: MyTasksCardProps) {
  const [activeTab, setActiveTab] = useState<TaskFilter>("all");

  const sortedTasks = useMemo(
    () => sortDashboardTasks(tasks, today),
    [tasks, today],
  );

  const tasksByTab = useMemo(() => {
    const byTab: Record<TaskFilter, DashboardTask[]> = {
      all: sortedTasks,
      todo: sortedTasks.filter((task) => task.status === "todo"),
      in_progress: sortedTasks.filter((task) => task.status === "in_progress"),
      done: sortedTasks.filter((task) => task.status === "done"),
    };

    return byTab;
  }, [sortedTasks]);

  const activeCount = tasksByTab[activeTab].length;

  return (
    <Card className="gap-0 rounded-xl py-0 shadow-panel [--card-spacing:0px]">
      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as TaskFilter)}
        className="gap-0"
      >
        <div className="flex flex-col gap-3 border-b border-border px-4 pt-4 pb-[17px] md:flex-row md:items-center md:justify-between md:px-6">
          <h2 className="flex items-center gap-2 text-base leading-6 font-semibold tracking-[-0.1px] text-foreground">
            My Tasks
            <span className="text-xs leading-4 font-medium text-foreground-secondary">
              ({activeCount})
            </span>
          </h2>

          <TabsList
            aria-label="Filter my tasks"
            className="h-8 max-w-full gap-1 overflow-x-auto rounded-lg bg-background p-1"
          >
            {TABS.map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="h-6 shrink-0 rounded-md px-3 text-xs font-medium data-active:bg-surface data-active:shadow-stat"
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        {TABS.map((tab) => {
          const visibleTasks = tasksByTab[tab.value].slice(0, ROW_LIMIT);
          const emptyMessage =
            tab.value === "all"
              ? "No tasks assigned to you yet."
              : "No tasks in this status.";

          return (
            <TabsContent key={tab.value} value={tab.value} className="mt-0">
              <TaskTable
                tasks={visibleTasks}
                today={today}
                emptyMessage={emptyMessage}
              />
            </TabsContent>
          );
        })}
      </Tabs>
    </Card>
  );
}
