import {
  BarChart3,
  CircleCheck,
  Folder,
  LayoutGrid,
  Settings,
  Users,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Mock count until tasks ship. */
  badge?: number;
  /** Rendered as a non-navigable item with a "Soon" hint. */
  soon?: boolean;
}

export const MAIN_NAV_ITEMS: readonly NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutGrid },
  {
    label: "My Tasks",
    href: "/my-tasks",
    icon: CircleCheck,
    // Mock open-task count. Replace with the dashboard query once tasks ship.
    badge: 6,
    soon: true,
  },
  { label: "Projects", href: "/projects", icon: Folder, soon: true },
  {
    label: "Contribution",
    href: "/contribution",
    icon: BarChart3,
    soon: true,
  },
];

export interface WorkspaceNavItem {
  key: "teams" | "projects" | "members" | "settings";
  label: string;
  icon: LucideIcon;
  /** Static count. Both team counts come from real data instead. */
  count?: number;
}

export const WORKSPACE_NAV_ITEMS: readonly WorkspaceNavItem[] = [
  { key: "teams", label: "My Teams", icon: UsersRound },
  { key: "projects", label: "Team projects", icon: Folder },
  {
    key: "members",
    label: "Current team members",
    icon: Users,
  },
  { key: "settings", label: "Team settings", icon: Settings },
];
