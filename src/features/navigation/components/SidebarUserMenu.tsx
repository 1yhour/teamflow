"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronsUpDown, LogOut, Settings } from "lucide-react";

import { UserAvatar, getInitials } from "@/components/shared/UserAvatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/features/auth/hooks/useAuth";

interface SidebarUserMenuProps {
  name: string;
  email: string;
  avatarUrl: string | null;
  userId: string;
}

export function SidebarUserMenu({
  name,
  email,
  avatarUrl,
  userId,
}: SidebarUserMenuProps) {
  const router = useRouter();
  const { signOut, isConfigured } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignOut() {
    setError(null);

    if (!isConfigured) {
      setError("Supabase is not configured.");
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await signOut();

      if (result.error) {
        setError(result.error);
        return;
      }

      router.replace("/login?message=signed-out");
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-1">
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={`Account menu for ${avatarUrl ? "" : `${getInitials(name)} `}${name}, ${email}`}
          className="flex w-full items-center gap-3 rounded-lg p-2 text-left transition hover:bg-surface-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <UserAvatar
            name={name}
            src={avatarUrl}
            seed={userId}
            size={36}
            variant="soft"
            tone="primary"
          />{" "}
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-foreground">
              {name}
            </span>{" "}
            <span className="block truncate text-xs font-medium text-foreground-secondary">
              {email}
            </span>
          </span>
          <ChevronsUpDown
            aria-hidden="true"
            className="size-[18px] shrink-0 text-foreground-secondary"
          />
        </DropdownMenuTrigger>

        <DropdownMenuContent side="top" align="start" sideOffset={8} className="w-60">
          <DropdownMenuGroup>
            <DropdownMenuLabel className="truncate">{email}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => router.push("/settings")}
              className="gap-2"
            >
              <Settings aria-hidden="true" />
              Profile settings
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={handleSignOut}
              disabled={isSubmitting}
              className="gap-2"
            >
              <LogOut aria-hidden="true" />
              {isSubmitting ? "Signing out…" : "Sign out"}
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      {error ? (
        <p role="alert" className="px-2 text-xs text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
