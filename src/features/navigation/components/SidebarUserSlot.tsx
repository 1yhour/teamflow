import { getCurrentUser } from "@/features/auth/server";
import { createAvatarSignedUrl } from "@/features/profile/server";

import { SidebarUserMenu } from "./SidebarUserMenu";

export async function SidebarUserSlot() {
  const user = await getCurrentUser();

  if (!user) {
    return null;
  }

  const avatarUrl = await createAvatarSignedUrl(user.avatarPath);

  return (
    <SidebarUserMenu
      name={user.fullName}
      email={user.email}
      avatarUrl={avatarUrl}
      userId={user.id}
    />
  );
}

export function SidebarUserSkeleton() {
  return (
    <div aria-hidden="true" className="flex items-center gap-3 p-2">
      <div className="size-9 animate-pulse rounded-full bg-surface-muted" />
      <div className="min-w-0 flex-1 space-y-2">
        <div className="h-4 w-28 animate-pulse rounded bg-surface-muted" />
        <div className="h-3 w-36 animate-pulse rounded bg-surface-muted" />
      </div>
    </div>
  );
}
