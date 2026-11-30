import type { ReactNode } from "react";

import { BrandMark } from "@/components/shared/BrandMark";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-slate-50 lg:grid lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-slate-950 px-12 py-12 lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden="true"
          className="absolute -left-24 top-20 size-72 rounded-full bg-indigo-500/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -right-20 bottom-10 size-80 rounded-full bg-sky-400/15 blur-3xl"
        />

        <div className="relative">
          <BrandMark href="/login" inverted />
        </div>

        <div className="relative max-w-md">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-300">
            Project management, simplified
          </p>
          <h2 className="mt-5 text-4xl font-semibold leading-tight tracking-tight text-white">
            Keep your team moving in the same direction.
          </h2>
          <p className="mt-5 text-base leading-7 text-slate-400">
            Projects, tasks, and updates stay together so everyone knows what
            to do next.
          </p>

          <ul className="mt-8 space-y-4 text-sm text-slate-300">
            {[
              "Clear ownership for every task",
              "One shared view of project progress",
              "Updates that reach the whole team",
            ].map((item) => (
              <li key={item} className="flex items-center gap-3">
                <span className="flex size-5 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-300">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="size-3.5"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.7 5.3a1 1 0 0 1 0 1.4l-7.5 7.5a1 1 0 0 1-1.4 0l-3.5-3.5a1 1 0 1 1 1.4-1.4l2.8 2.8 6.8-6.8a1 1 0 0 1 1.4 0Z"
                      clipRule="evenodd"
                    />
                  </svg>
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-slate-500">
          Secure authentication powered by Supabase.
        </p>
      </aside>

      <main className="flex min-h-dvh items-center justify-center px-4 py-10 sm:px-6 lg:px-10">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <BrandMark href="/login" />
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50 sm:p-8">
            {children}
          </div>
          <p className="mt-6 text-center text-xs text-slate-400">
            By continuing, you agree to keep your workspace secure.
          </p>
        </div>
      </main>
    </div>
  );
}
