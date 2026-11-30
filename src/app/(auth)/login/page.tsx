import type { Metadata } from "next";
import { Suspense } from "react";

import { LoginForm } from "@/features/auth/components/LoginForm";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<AuthFormFallback />}>
      <LoginForm />
    </Suspense>
  );
}

function AuthFormFallback() {
  return (
    <div aria-hidden="true" className="space-y-5">
      <div className="h-7 w-40 animate-pulse rounded-lg bg-slate-100" />
      <div className="h-4 w-64 animate-pulse rounded bg-slate-100" />
      <div className="h-11 animate-pulse rounded-xl bg-slate-100" />
      <div className="h-11 animate-pulse rounded-xl bg-slate-100" />
      <div className="h-11 animate-pulse rounded-xl bg-slate-100" />
    </div>
  );
}
