import type { ReactNode } from "react";

export function ConfigNotice() {
  return (
    <div
      role="status"
      className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900"
    >
      <p className="font-semibold">Supabase setup required</p>
      <p className="mt-1">
        Add <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
        and{" "}
        <code className="font-mono text-xs">
          NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
        </code>{" "}
        to <code className="font-mono text-xs">.env.local</code>, then restart
        the dev server.
      </p>
    </div>
  );
}

export function InfoAlert({ children }: { children: ReactNode }) {
  return (
    <div
      role="status"
      className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-6 text-emerald-800"
    >
      {children}
    </div>
  );
}

export function ErrorAlert({ children }: { children: ReactNode }) {
  return (
    <div
      role="alert"
      className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
    >
      {children}
    </div>
  );
}
