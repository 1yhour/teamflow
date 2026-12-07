import type { ReactNode } from "react";

import { AppSidebar } from "@/features/navigation/components/AppSidebar";
import { MobileNav } from "@/features/navigation/components/MobileNav";
import { CreateTeamDialogProvider } from "@/features/teams/components/CreateTeamDialogProvider";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <CreateTeamDialogProvider>
      <div className="min-h-dvh bg-background">
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-border lg:block">
          <AppSidebar />
        </aside>

        <div className="lg:pl-64">
          <MobileNav>
            <AppSidebar />
          </MobileNav>

          <main className="min-h-dvh">{children}</main>
        </div>
      </div>
    </CreateTeamDialogProvider>
  );
}
