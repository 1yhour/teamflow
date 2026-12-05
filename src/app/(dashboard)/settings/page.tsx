import type { Metadata } from "next";
import { Suspense } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireUser } from "@/features/auth/server";
import { PageBody } from "@/features/navigation/components/PageBody";
import { ProfileForm } from "@/features/profile/components/ProfileForm";
import { createAvatarSignedUrl, getProfile } from "@/features/profile/server";

export const metadata: Metadata = {
  title: "Settings",
};

export default function SettingsPage() {
  return (
    <PageBody size="narrow">
      <Suspense fallback={<SettingsSkeleton />}>
        <SettingsContent />
      </Suspense>
    </PageBody>
  );
}

async function SettingsContent() {
  const user = await requireUser();
  const profile = await getProfile(user.id);

  const displayName = profile?.displayName ?? user.fullName;
  const avatarUrl = await createAvatarSignedUrl(
    profile?.avatarPath ?? user.avatarPath,
  );

  return (
    <div className="max-w-3xl space-y-8">
      <section>
        <p className="text-sm font-medium text-primary">Settings</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
          Profile settings
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-foreground-secondary">
          Update how you appear to teammates. Your display name and photo are
          shown across TeamFlow.
        </p>
      </section>

      <Card>
        <CardHeader className="border-b">
          <CardTitle>Profile</CardTitle>
          <CardDescription>
            Choose a name and photo that help your team recognize you.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileForm
            userId={user.id}
            email={user.email}
            initialDisplayName={displayName}
            avatarUrl={avatarUrl}
          />
        </CardContent>
      </Card>
    </div>
  );
}

function SettingsSkeleton() {
  return (
    <div aria-hidden="true" className="max-w-3xl space-y-8">
      <div className="space-y-3">
        <div className="h-4 w-20 animate-pulse rounded bg-border" />
        <div className="h-9 w-64 max-w-full animate-pulse rounded-lg bg-border" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded bg-border" />
      </div>
      <div className="h-96 animate-pulse rounded-lg border border-border bg-card" />
    </div>
  );
}
