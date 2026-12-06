import { cn } from "@/lib/utils";

/**
 * Team badge initials: the first character of the first two words, matching
 * the Figma tiles ("CS 401 Capstone" -> "C4", "Robotics Club" -> "RC").
 * A single-word name falls back to its first two characters.
 */
export function getTeamInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);

  if (words.length === 0) {
    return "TF";
  }

  const first = Array.from(words[0])[0] ?? "T";

  if (words.length === 1) {
    return Array.from(words[0]).slice(0, 2).join("").toUpperCase();
  }

  const second = Array.from(words[1])[0] ?? "";

  return `${first}${second}`.toUpperCase();
}

interface TeamAvatarProps {
  name: string;
  className?: string;
}

export function TeamAvatar({ name, className }: TeamAvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-medium text-on-primary",
        className,
      )}
    >
      {getTeamInitials(name)}
    </span>
  );
}
