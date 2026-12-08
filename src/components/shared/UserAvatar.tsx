"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";

export type UserAvatarSize = 24 | 32 | 36 | 40 | 64;

/** `solid` is the original white-on-colour fallback; `soft` matches the app shell. */
export type UserAvatarVariant = "solid" | "soft";
export type UserAvatarTone = "primary" | "neutral";

interface UserAvatarProps {
  name: string;
  src?: string | null;
  /** Stable value used for the fallback colour. Defaults to the name. */
  seed?: string;
  size?: UserAvatarSize;
  variant?: UserAvatarVariant;
  /** Only used when `variant="soft"`. */
  tone?: UserAvatarTone;
  /** Overrides the initials text weight/colour without touching the shell. */
  initialsClassName?: string;
  className?: string;
}

const SIZE_CLASSES: Record<
  UserAvatarSize,
  { box: string; text: string }
> = {
  24: { box: "size-6", text: "text-xs" },
  32: { box: "size-8", text: "text-xs" },
  36: { box: "size-9", text: "text-xs" },
  40: { box: "size-10", text: "text-sm" },
  64: { box: "size-16", text: "text-lg" },
};

// DESIGN_SYSTEM.md §2.5 — Tailwind classes map to the exact palette hexes.
const AVATAR_TONES = [
  "bg-indigo-600",
  "bg-cyan-600",
  "bg-emerald-600",
  "bg-amber-600",
  "bg-pink-600",
  "bg-violet-600",
  "bg-slate-600",
] as const;

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return "?";
  }

  if (parts.length === 1) {
    return Array.from(parts[0]).slice(0, 2).join("").toUpperCase();
  }

  const first = Array.from(parts[0])[0] ?? "";
  const last = Array.from(parts[parts.length - 1])[0] ?? "";

  return `${first}${last}`.toUpperCase();
}

function getTone(seed: string): string {
  let hash = 0;

  for (const character of seed) {
    hash = (hash * 31 + (character.codePointAt(0) ?? 0)) >>> 0;
  }

  return AVATAR_TONES[hash % AVATAR_TONES.length];
}

export function UserAvatar({
  name,
  src,
  seed,
  size = 40,
  variant = "solid",
  tone = "neutral",
  initialsClassName,
  className,
}: UserAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(src) && failedSrc !== src;
  const sizes = SIZE_CLASSES[size];
  const label = name.trim() || "User";

  const softTone =
    tone === "primary"
      ? "border border-border bg-primary-soft text-primary-strong"
      : "border border-border bg-surface-muted text-foreground-strong-secondary";

  const fallbackClasses = showImage
    ? "bg-slate-200"
    : variant === "soft"
      ? softTone
      : cn("text-white", getTone(seed ?? label));

  return (
    <span
      role="img"
      aria-label={`${label} avatar`}
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full select-none",
        sizes.box,
        sizes.text,
        fallbackClasses,
        className,
      )}
    >
      {showImage ? (
        // Signed Supabase URLs are short-lived; the image optimiser would
        // cache them past their expiry, so a plain image element is correct.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src ?? undefined}
          alt=""
          width={size}
          height={size}
          className="size-full object-cover"
          onError={() => setFailedSrc(src ?? null)}
        />
      ) : (
        <span
          aria-hidden="true"
          className={cn("font-semibold leading-none", initialsClassName)}
        >
          {getInitials(label)}
        </span>
      )}
    </span>
  );
}
