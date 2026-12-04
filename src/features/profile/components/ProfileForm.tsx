"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/client";

import {
  DISPLAY_NAME_MAX_LENGTH,
  normalizeDisplayName,
  validateDisplayName,
} from "../validation";
import { AvatarField } from "./AvatarField";

interface ProfileFormProps {
  userId: string;
  email: string;
  initialDisplayName: string;
  avatarUrl: string | null;
}

export function ProfileForm({
  userId,
  email,
  initialDisplayName,
  avatarUrl,
}: ProfileFormProps) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [nameError, setNameError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const isDirty =
    normalizeDisplayName(displayName) !==
    normalizeDisplayName(initialDisplayName);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setSuccessMessage(null);

    const validationError = validateDisplayName(displayName);
    setNameError(validationError ?? null);

    if (validationError) {
      return;
    }

    if (!isSupabaseConfigured()) {
      setFormError(
        "Supabase is not configured. Add the environment variables and restart the server.",
      );
      return;
    }

    const nextName = normalizeDisplayName(displayName);
    setIsSaving(true);

    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("profiles")
        .update({ display_name: nextName })
        .eq("id", userId);

      if (error) {
        setFormError(getProfileErrorMessage(error.message));
        return;
      }

      setDisplayName(nextName);
      setSuccessMessage("Profile updated.");
      router.refresh();
    } catch {
      setFormError(
        "We couldn't save your profile. Check your connection and try again.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-8">
      <AvatarField userId={userId} name={displayName || email} avatarUrl={avatarUrl} />

      <div className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="displayName">Display name</Label>
          <Input
            id="displayName"
            name="displayName"
            value={displayName}
            onChange={(event) => {
              setDisplayName(event.target.value);
              setNameError(null);
              setFormError(null);
              setSuccessMessage(null);
            }}
            autoComplete="name"
            placeholder="Alex Johnson"
            maxLength={DISPLAY_NAME_MAX_LENGTH}
            disabled={isSaving}
            aria-invalid={Boolean(nameError)}
            aria-describedby={
              nameError ? "displayName-error" : "displayName-help"
            }
          />
          {nameError ? (
            <p id="displayName-error" className="text-xs text-danger">
              {nameError}
            </p>
          ) : (
            <p
              id="displayName-help"
              className="text-xs leading-5 text-foreground-secondary"
            >
              This is how teammates see you across TeamFlow.
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email address</Label>
          <Input
            id="email"
            name="email"
            type="email"
            value={email}
            readOnly
            autoComplete="email"
            className="bg-muted text-foreground-secondary"
            aria-describedby="email-help"
          />
          <p
            id="email-help"
            className="text-xs leading-5 text-foreground-secondary"
          >
            Email changes aren&apos;t available yet.
          </p>
        </div>
      </div>

      {formError ? (
        <p
          role="alert"
          className="rounded-lg border border-danger-border bg-danger-soft px-3 py-2 text-sm leading-5 text-danger"
        >
          {formError}
        </p>
      ) : null}

      {successMessage ? (
        <p
          role="status"
          className="rounded-lg border border-success-border bg-success-soft px-3 py-2 text-sm leading-5 text-success"
        >
          {successMessage}
        </p>
      ) : null}

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={isSaving || !isDirty}>
          {isSaving ? <Spinner className="size-4" /> : null}
          {isSaving ? "Saving…" : "Save changes"}
        </Button>
        <p className="text-xs text-foreground-secondary">
          Your name updates everywhere in the workspace.
        </p>
      </div>
    </form>
  );
}

function getProfileErrorMessage(message: string): string {
  const normalized = message.toLowerCase();

  if (
    normalized.includes("row-level security") ||
    normalized.includes("permission") ||
    normalized.includes("unauthorized")
  ) {
    return "You don't have permission to update this profile. Sign in again and retry.";
  }

  if (normalized.includes("display_name")) {
    return "That display name isn't valid. Use 2 to 80 characters.";
  }

  return "We couldn't save your profile. Please try again.";
}
