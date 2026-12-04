import Link from "next/link";
import { Suspense, type ReactNode } from "react";

import { BrandMark } from "@/components/shared/BrandMark";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { LogoutButton } from "@/features/auth/components/LogoutButton";
import { getCurrentUser } from "@/features/auth/server";
import { createAvatarSignedUrl } from "@/features/profile/server";
import {
  TeamSwitcherSkeleton,
  TeamSwitcherSlot,
} from "@/features/teams/components/TeamSwitcherSlot";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-slate-50">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <BrandMark href="/dashboard" compact />
            <Suspense fallback={<TeamSwitcherSkeleton />}>
              <TeamSwitcherSlot />
            </Suspense>
            <nav aria-label="Main navigation" className="hidden lg:flex">
              <Link
                href="/dashboard"
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
              >
                Dashboard
              </Link>
              <Link
                href="/teams"
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
              >
                Teams
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <Suspense fallback={<TopbarUserSkeleton />}>
              <TopbarUser />
            </Suspense>
            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}

async function TopbarUser() {
  const user = await getCurrentUser();

  if (!user) {
    return null;
  }

  const avatarUrl = await createAvatarSignedUrl(user.avatarPath);

  return (
    <Link
      href="/settings"
      aria-label="Profile settings"
      className="flex min-w-0 items-center gap-2 rounded-lg px-1.5 py-1.5 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
    >
      <UserAvatar name={user.fullName} src={avatarUrl} seed={user.id} size={32} />
      <span className="hidden max-w-36 truncate text-sm font-medium text-slate-700 lg:inline">
        {user.fullName}
      </span>
    </Link>
  );
}

function TopbarUserSkeleton() {
  return (
    <div aria-hidden="true" className="flex items-center gap-2 px-1.5 py-1.5">
      <div className="size-8 animate-pulse rounded-full bg-slate-200" />
      <div className="hidden h-4 w-24 animate-pulse rounded bg-slate-200 lg:block" />
    </div>
  );
}
