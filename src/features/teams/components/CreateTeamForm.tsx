"use client";

import Link from "next/link";
import { useActionState, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";

import { createTeam } from "../actions";
import { INITIAL_CREATE_TEAM_STATE } from "../types";
import { TEAM_NAME_MAX_LENGTH, validateTeamName } from "../validation";

export function CreateTeamForm() {
  const [state, formAction, isPending] = useActionState(
    createTeam,
    INITIAL_CREATE_TEAM_STATE,
  );
  const [name, setName] = useState("");
  const [clientError, setClientError] = useState<string | null>(null);
  const [showServerFeedback, setShowServerFeedback] = useState(true);

  const nameError =
    clientError ?? (showServerFeedback ? state.fieldErrors?.name : undefined);
  const formError = showServerFeedback ? state.formError : undefined;

  function handleNameChange(value: string) {
    setName(value);
    setClientError(null);
    setShowServerFeedback(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (isPending) {
      event.preventDefault();
      return;
    }

    const validationError = validateTeamName(name);

    if (validationError) {
      event.preventDefault();
      setClientError(validationError);
      setShowServerFeedback(false);
      return;
    }

    setClientError(null);
    setShowServerFeedback(true);
  }

  return (
    <form
      action={formAction}
      onSubmit={handleSubmit}
      noValidate
      className="space-y-6"
    >
      <div className="space-y-2">
        <Label htmlFor="teamName">Team name</Label>
        <Input
          id="teamName"
          name="name"
          value={name}
          onChange={(event) => handleNameChange(event.target.value)}
          placeholder="Product design"
          autoComplete="off"
          maxLength={TEAM_NAME_MAX_LENGTH}
          disabled={isPending}
          aria-invalid={Boolean(nameError)}
          aria-describedby={nameError ? "teamName-error" : "teamName-help"}
        />
        {nameError ? (
          <p id="teamName-error" className="text-xs text-danger">
            {nameError}
          </p>
        ) : (
          <p
            id="teamName-help"
            className="text-xs leading-5 text-foreground-secondary"
          >
            Choose a name your teammates will recognize.
          </p>
        )}
      </div>

      {formError ? (
        <p
          role="alert"
          className="rounded-lg border border-danger-border bg-danger-soft px-3 py-2 text-sm leading-5 text-danger"
        >
          {formError}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={isPending}>
          {isPending ? <Spinner className="size-4" /> : null}
          {isPending ? "Creating…" : "Create team"}
        </Button>
        <Link
          href="/dashboard"
          className="text-sm font-medium text-foreground-secondary transition hover:text-foreground"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
