"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, useState } from "react";

import { getSafeRedirectPath } from "../redirect";
import { hasErrors, validateLogin, type LoginErrors } from "../validation";
import { useAuth } from "../hooks/useAuth";
import { ConfigNotice, ErrorAlert, InfoAlert } from "./FormFeedback";
import { OAuthButtons } from "./OAuthButtons";
import { PasswordField } from "./PasswordField";
import { SubmitButton } from "./SubmitButton";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signIn, isConfigured } = useAuth();
  const nextPath = getSafeRedirectPath(
    searchParams.get("returnTo") ?? searchParams.get("next"),
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<LoginErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const notice =
    searchParams.get("message") === "signed-out"
      ? "You have been signed out."
      : searchParams.get("error") === "confirmation"
        ? "We couldn't confirm your email link. Please try signing in again."
        : null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const nextErrors = validateLogin({ email, password });
    setErrors(nextErrors);

    if (hasErrors(nextErrors)) {
      return;
    }

    if (!isConfigured) {
      setFormError(
        "Supabase is not configured yet. Add the environment variables from the README to .env.local and restart the server.",
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await signIn(email, password);

      if (result.error) {
        setFormError(result.error);
        return;
      }

      router.replace(nextPath);
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Welcome back
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Sign in to continue to your TeamFlow workspace.
        </p>
      </div>

      {!isConfigured ? <ConfigNotice /> : null}
      {notice ? <InfoAlert>{notice}</InfoAlert> : null}
      {formError ? <ErrorAlert>{formError}</ErrorAlert> : null}

      <OAuthButtons nextPath={nextPath} onError={setFormError} />

      <div className="relative my-6">
        <div aria-hidden="true" className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-200" />
        </div>
        <div className="relative flex justify-center text-xs uppercase tracking-wide">
          <span className="bg-white px-3 text-slate-400">
            or continue with email
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setErrors((current) => ({ ...current, email: undefined }));
              setFormError(null);
            }}
            autoComplete="email"
            placeholder="you@company.com"
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:bg-slate-50"
          />
          {errors.email ? (
            <p id="email-error" className="mt-1.5 text-sm text-red-600">
              {errors.email}
            </p>
          ) : null}
        </div>

        <PasswordField
          id="password"
          label="Password"
          value={password}
          onChange={(value) => {
            setPassword(value);
            setErrors((current) => ({ ...current, password: undefined }));
            setFormError(null);
          }}
          autoComplete="current-password"
          placeholder="Enter your password"
          error={errors.password}
          disabled={isSubmitting}
        />

        <div className="flex items-center justify-end">
          <Link
            href="/forgot-password"
            className="text-sm font-medium text-indigo-600 transition hover:text-indigo-500"
          >
            Forgot password?
          </Link>
        </div>

        <SubmitButton
          isSubmitting={isSubmitting}
          label="Sign in"
          loadingLabel="Signing in…"
        />
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        New to TeamFlow?{" "}
        <Link
          href="/register"
          className="font-semibold text-indigo-600 transition hover:text-indigo-500"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
