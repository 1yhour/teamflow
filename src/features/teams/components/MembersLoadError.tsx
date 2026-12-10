import { AlertCircle } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

import { RetryButton } from "./RetryButton";

export function MembersLoadError({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <Alert variant="destructive">
        <AlertCircle aria-hidden="true" />
        <AlertTitle>Couldn&apos;t load members</AlertTitle>
        <AlertDescription>{message}</AlertDescription>
      </Alert>
      <div className="mt-4">
        <RetryButton />
      </div>
    </div>
  );
}
