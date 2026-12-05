import type { DashboardSnapshot } from "../types";

/**
 * UI-first mock data for the Figma "Application Shell" screen.
 * Replace with Supabase queries once the layout is approved.
 */
export const MOCK_DASHBOARD: DashboardSnapshot = {
  teamName: "CS 401 Capstone",
  sprint: "Sprint 3",
  stats: [
    {
      id: "active-projects",
      label: "Active projects",
      value: "3",
      pill: { label: "On track", tone: "success" },
    },
    {
      id: "open-tasks",
      label: "Open tasks",
      value: "14",
      meta: "4 assigned to you",
    },
    {
      id: "due-this-week",
      label: "Due this week",
      value: "4",
      pill: { label: "Due Friday", tone: "warning" },
    },
    {
      id: "team-members",
      label: "Team members",
      value: "5",
      meta: "Fall Semester",
    },
  ],
  milestones: [
    {
      id: "milestone-api-schema",
      title: "Finalize telemetry API schema",
      project: "Solar Telemetry App",
      assignee: "Liam Patel",
      dueDate: "Dec 6",
      status: { label: "In review", tone: "warning" },
    },
    {
      id: "milestone-usability",
      title: "Usability test protocol & consent form",
      project: "Campus Transit Study",
      assignee: "Maya Chen",
      dueDate: "Dec 8",
      status: { label: "On track", tone: "success" },
    },
    {
      id: "milestone-demo",
      title: "Prepare midterm demo slide deck",
      project: "CS 401 Capstone",
      assignee: "Sofia Alvarez",
      dueDate: "Dec 11",
      status: { label: "Planned", tone: "primary" },
    },
  ],
  members: [
    {
      id: "member-maya",
      name: "Maya Chen",
      role: "Team Lead",
      online: true,
      tone: "primary",
    },
    {
      id: "member-liam",
      name: "Liam Patel",
      role: "Backend & API",
      online: true,
      tone: "neutral",
    },
    {
      id: "member-sofia",
      name: "Sofia Alvarez",
      role: "Product Design",
      online: true,
      tone: "neutral",
    },
    {
      id: "member-noah",
      name: "Noah Kim",
      role: "Frontend UI",
      online: false,
      tone: "neutral",
    },
    {
      id: "member-elena",
      name: "Elena Brooks",
      role: "QA & Docs",
      online: true,
      tone: "neutral",
    },
  ],
};
