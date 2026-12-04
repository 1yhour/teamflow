"use client";

import { useState, type ReactNode } from "react";

import type { OAuthProvider } from "../context/AuthContext";
import { useAuth } from "../hooks/useAuth";

interface OAuthButtonsProps {
  nextPath?: string;
  onError: (message: string | null) => void;
}

const PROVIDERS: { id: OAuthProvider; label: string; icon: ReactNode }[] = [
  { id: "google", label: "Continue with Google", icon: <GoogleIcon /> },
  { id: "github", label: "Continue with GitHub", icon: <GitHubIcon /> },
];

export function OAuthButtons({ nextPath, onError }: OAuthButtonsProps) {
  const { signInWithOAuth } = useAuth();
  const [pendingProvider, setPendingProvider] = useState<OAuthProvider | null>(
    null,
  );

  async function handleSignIn(provider: OAuthProvider) {
    onError(null);
    setPendingProvider(provider);

    try {
      const result = await signInWithOAuth(provider, nextPath);

      if (result.error) {
        onError(result.error);
        setPendingProvider(null);
        return;
      }

      // On success Supabase redirects the browser to the provider. Keep the
      // pending state so both buttons stay disabled while navigation starts.
    } catch {
      onError("We couldn't start that sign-in. Please try again.");
      setPendingProvider(null);
    }
  }

  return (
    <div className="space-y-3">
      {PROVIDERS.map(({ id, label, icon }) => {
        const isPending = pendingProvider === id;

        return (
          <button
            key={id}
            type="button"
            onClick={() => handleSignIn(id)}
            disabled={pendingProvider !== null}
            aria-busy={isPending}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? (
              <span
                aria-hidden="true"
                className="size-4 animate-spin rounded-full border-2 border-slate-300 border-t-slate-600"
              />
            ) : (
              icon
            )}
            {isPending ? "Redirecting…" : label}
          </button>
        );
      })}
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.57 5.57 0 0 1-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A11.99 11.99 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29a7.2 7.2 0 0 1 0-4.58V6.62H1.29a11.99 11.99 0 0 0 0 10.76l3.98-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.69 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75Z"
      />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="size-4"
    >
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.09 3.29 9.4 7.86 10.93.58.1.79-.25.79-.56v-2.2c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.12 3.05.74.81 1.18 1.84 1.18 3.1 0 4.43-2.69 5.41-5.25 5.69.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}
