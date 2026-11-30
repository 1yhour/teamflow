import Link from "next/link";
import type { ReactNode } from "react";

import { BrandMark } from "@/components/shared/BrandMark";
import { LogoutButton } from "@/features/auth/components/LogoutButton";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-slate-50">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-6">
            <BrandMark href="/dashboard" />
            <nav aria-label="Main navigation" className="hidden sm:flex">
              <Link
                href="/dashboard"
                aria-current="page"
                className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-900"
              >
                Dashboard
              </Link>
            </nav>
          </div>
          <LogoutButton />
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
