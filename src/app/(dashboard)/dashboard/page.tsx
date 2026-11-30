import type { Metadata } from "next";
import { Suspense } from "react";

import { requireUser } from "@/features/auth/server";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  const user = await requireUser();

  return (
    <div className="space-y-8">
      <section>
        <p className="text-sm font-medium text-indigo-600">Dashboard</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
          Welcome, {user.fullName}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Your account is authenticated and your session is active. Team and
          project features will appear here as they are built.
        </p>
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="size-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                />
              </svg>
            </span>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Session active
              </h2>
              <p className="text-sm text-slate-500">
                Protected by Supabase Auth
              </p>
            </div>
          </div>

          <dl className="mt-6 space-y-4 border-t border-slate-100 pt-5 text-sm">
            <div>
              <dt className="font-medium text-slate-500">Name</dt>
              <dd className="mt-1 text-slate-900">{user.fullName}</dd>
            </div>
            <div>
              <dt className="font-medium text-slate-500">Email</dt>
              <dd className="mt-1 break-all text-slate-900">{user.email}</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">Next steps</h2>
          <p className="mt-1 text-sm text-slate-500">
            Authentication is ready. The next features build on this session.
          </p>
          <ul className="mt-5 space-y-3 text-sm text-slate-600">
            {[
              "Create the teams and team_members tables",
              "Add projects and tasks with RLS policies",
              "Build the Kanban board and task comments",
              "Enable realtime updates",
            ].map((item) => (
              <li key={item} className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-1.5 size-1.5 shrink-0 rounded-full bg-indigo-500"
                />
                {item}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-8">
      <div className="space-y-3">
        <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
        <div className="h-9 w-80 max-w-full animate-pulse rounded-lg bg-slate-200" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded bg-slate-200" />
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <div className="h-72 animate-pulse rounded-2xl bg-white shadow-sm" />
        <div className="h-72 animate-pulse rounded-2xl bg-white shadow-sm" />
      </div>
    </div>
  );
}
