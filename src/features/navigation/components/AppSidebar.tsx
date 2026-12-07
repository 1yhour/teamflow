import { Suspense } from "react";

import { BrandMark } from "@/components/shared/BrandMark";
import {
  TeamSwitcherSkeleton,
  TeamSwitcherSlot,
} from "@/features/teams/components/TeamSwitcherSlot";

import { SidebarNavSkeleton } from "./SidebarNav";
import { SidebarNavSlot } from "./SidebarNavSlot";
import { SidebarUserSkeleton, SidebarUserSlot } from "./SidebarUserSlot";

export function AppSidebar() {
  return (
    <div className="flex h-full min-h-0 flex-col bg-surface">
      <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
        <BrandMark href="/dashboard" variant="sidebar" />

        <Suspense fallback={<TeamSwitcherSkeleton variant="sidebar" />}>
          <TeamSwitcherSlot variant="sidebar" />
        </Suspense>

        <Suspense fallback={<SidebarNavSkeleton />}>
          <SidebarNavSlot />
        </Suspense>
      </div>

      <div className="border-t border-border p-4">
        <Suspense fallback={<SidebarUserSkeleton />}>
          <SidebarUserSlot />
        </Suspense>
      </div>
    </div>
  );
}
