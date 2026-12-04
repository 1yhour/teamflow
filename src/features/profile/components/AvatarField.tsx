"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type ChangeEvent } from "react";
import { Trash2, Upload } from "lucide-react";

import { UserAvatar } from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/client";

import { validateAvatarFile } from "../validation";

const AVATARS_BUCKET = "avatars";

interface AvatarFieldProps {
  userId: string;
  name: string;
  avatarUrl: string | null;
}

export function AvatarField({ userId, name, avatarUrl }: AvatarFieldProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const isBusy = isUploading || isRemoving;
  const avatarPath = `${userId}/avatar`;

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    setError(null);
    setSuccessMessage(null);

    const validationError = validateAvatarFile(file);

    if (validationError) {
      setError(validationError);
      return;
    }

    if (!isSupabaseConfigured()) {
      setError(
        "Supabase is not configured. Add the environment variables and restart the server.",
      );
      return;
    }

    setIsUploading(true);

    try {
      const supabase = createClient();

      const { error: uploadError } = await supabase.storage
        .from(AVATARS_BUCKET)
        .upload(avatarPath, file, {
          upsert: true,
          contentType: file.type,
          cacheControl: "0",
        });

      if (uploadError) {
        setError(getAvatarErrorMessage(uploadError.message));
        return;
      }

      const { error: updateError } = await supabase
        .from("profiles")
        .update({ avatar_url: avatarPath })
        .eq("id", userId);

      if (updateError) {
        setError(getAvatarErrorMessage(updateError.message));
        return;
      }

      setSuccessMessage("Avatar updated.");
      router.refresh();
    } catch {
      setError("We couldn't upload your avatar. Check your connection and try again.");
    } finally {
      setIsUploading(false);
    }
  }

  async function handleRemove() {
    setError(null);
    setSuccessMessage(null);

    if (!isSupabaseConfigured()) {
      setError(
        "Supabase is not configured. Add the environment variables and restart the server.",
      );
      return;
    }

    setIsRemoving(true);

    try {
      const supabase = createClient();

      const { error: updateError } = await supabase
        .from("profiles")
        .update({ avatar_url: null })
        .eq("id", userId);

      if (updateError) {
        setError(getAvatarErrorMessage(updateError.message));
        return;
      }

      const { error: removeError } = await supabase.storage
        .from(AVATARS_BUCKET)
        .remove([avatarPath]);

      if (removeError) {
        setError(
          "The avatar was removed from your profile, but the old file could not be deleted. Try again later.",
        );
      } else {
        setSuccessMessage("Avatar removed.");
      }

      router.refresh();
    } catch {
      setError("We couldn't remove your avatar. Check your connection and try again.");
    } finally {
      setIsRemoving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <UserAvatar name={name} src={avatarUrl} seed={userId} size={64} />

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={handleFileChange}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isBusy}
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload aria-hidden="true" />
            {isUploading
              ? "Uploading…"
              : avatarUrl
                ? "Change photo"
                : "Upload photo"}
          </Button>

          {avatarUrl ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isBusy}
              onClick={handleRemove}
              className="text-danger hover:bg-danger-soft hover:text-danger"
            >
              <Trash2 aria-hidden="true" />
              {isRemoving ? "Removing…" : "Remove"}
            </Button>
          ) : null}
        </div>
      </div>

      <p className="text-xs leading-5 text-foreground-secondary">
        JPEG, PNG, or WebP, up to 2 MB.
      </p>

      {error ? (
        <p
          role="alert"
          className="rounded-lg border border-danger-border bg-danger-soft px-3 py-2 text-sm leading-5 text-danger"
        >
          {error}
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
    </div>
  );
}

function getAvatarErrorMessage(message: string): string {
  const normalized = message.toLowerCase();

  if (normalized.includes("mime") || normalized.includes("type")) {
    return "Choose a JPEG, PNG, or WebP image.";
  }

  if (normalized.includes("size") || normalized.includes("too large")) {
    return "The image must be 2 MB or smaller.";
  }

  if (
    normalized.includes("row-level security") ||
    normalized.includes("permission") ||
    normalized.includes("unauthorized")
  ) {
    return "You don't have permission to update this avatar. Sign in again and retry.";
  }

  return "We couldn't save your avatar. Please try again.";
}
