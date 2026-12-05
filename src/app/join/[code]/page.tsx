import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AlertCircle } from "lucide-react";

import { BrandMark } from "@/components/shared/BrandMark";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { getCurrentUser } from "@/features/auth/server";
import { RetryButton } from "@/features/teams/components/RetryButton";
import { joinTeamWithCode } from "@/features/teams/server";

export const metadata: Metadata = {
  title: "Join team",
};

export default function JoinPage({ params }: PageProps<"/join/[code]">) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <BrandMark href="/dashboard" />
        </div>
        <Suspense fallback={<JoinSkeleton />}>
          <JoinContent params={params} />
        </Suspense>
      </div>
    </main>
  );
}

async function JoinContent({
  params,
}: Pick<PageProps<"/join/[code]">, "params">) {
  const { code } = await params;
  const user = await getCurrentUser();

  if (!user) {
    redirect(`/login?returnTo=${encodeURIComponent(`/join/${code}`)}`);
  }

  const result = await joinTeamWithCode(code);

  if (result.teamId) {
    redirect(`/teams/${result.teamId}`);
  }

  return <JoinFailure invalidCode={result.invalidCode} error={result.error} />;
}

function JoinFailure({
  invalidCode,
  error,
}: {
  invalidCode: boolean;
  error: string | null;
}) {
  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>
          {invalidCode
            ? "This invite link is no longer valid"
            : "We couldn't join this team"}
        </CardTitle>
        <CardDescription>
          {invalidCode
            ? "Ask the team owner for a new invite link."
            : "Try again, or go back to your dashboard."}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error ? (
          <Alert variant="destructive">
            <AlertCircle aria-hidden="true" />
            <AlertTitle>Join failed</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}
        <div className="flex flex-wrap items-center gap-3">
          {invalidCode ? null : <RetryButton />}
          <Link
            href="/dashboard"
            className={buttonVariants({
              variant: invalidCode ? "default" : "outline",
            })}
          >
            Go to dashboard
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

function JoinSkeleton() {
  return (
    <Card>
      <CardContent className="flex items-center gap-3 py-8 text-sm text-foreground-secondary">
        <Spinner className="size-4" />
        Joining team...
      </CardContent>
    </Card>
  );
}
