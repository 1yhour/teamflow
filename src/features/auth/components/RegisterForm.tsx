"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";

import { useAuth } from "../hooks/useAuth";
import {
  hasErrors,
  validateRegistration,
  type RegisterErrors,
} from "../validation";
import { ConfigNotice, ErrorAlert, InfoAlert } from "./FormFeedback";
import { PasswordField } from "./PasswordField";
import { SubmitButton } from "./SubmitButton";

export function RegisterForm() {
  const router = useRouter();
  const { signUp, isConfigured } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setSuccessMessage(null);

    const nextErrors = validateRegistration({
      fullName,
      email,
      password,
      confirmPassword,
    });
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
      const result = await signUp({ fullName, email, password });

      if (result.error) {
        setFormError(result.error);
        return;
      }

      if (result.emailConfirmationRequired) {
        setSuccessMessage(
          `Account created. Check ${email.trim()} for a confirmation link, then sign in.`,
        );
        return;
      }

      router.replace("/dashboard");
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Create your account
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Start organizing your team&apos;s projects in one workspace.
        </p>
      </div>

      {!isConfigured ? <ConfigNotice /> : null}
      {successMessage ? <InfoAlert>{successMessage}</InfoAlert> : null}
      {formError ? <ErrorAlert>{formError}</ErrorAlert> : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div>
          <label
            htmlFor="fullName"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Full name
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            value={fullName}
            onChange={(event) => {
              setFullName(event.target.value);
              setErrors((current) => ({ ...current, fullName: undefined }));
              setFormError(null);
            }}
            autoComplete="name"
            placeholder="Alex Johnson"
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? "fullName-error" : undefined}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:bg-slate-50"
          />
          {errors.fullName ? (
            <p id="fullName-error" className="mt-1.5 text-sm text-red-600">
              {errors.fullName}
            </p>
          ) : null}
        </div>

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
          autoComplete="new-password"
          placeholder="At least 8 characters"
          error={errors.password}
          disabled={isSubmitting}
        />

        <PasswordField
          id="confirmPassword"
          label="Confirm password"
          value={confirmPassword}
          onChange={(value) => {
            setConfirmPassword(value);
            setErrors((current) => ({
              ...current,
              confirmPassword: undefined,
            }));
            setFormError(null);
          }}
          autoComplete="new-password"
          placeholder="Re-enter your password"
          error={errors.confirmPassword}
          disabled={isSubmitting}
        />

        <SubmitButton
          isSubmitting={isSubmitting}
          label="Create account"
          loadingLabel="Creating account…"
        />
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-indigo-600 transition hover:text-indigo-500"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
