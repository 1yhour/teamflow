"use client";

import Link from "next/link";
import { useActionState, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";

import { createTeam } from "../actions";
import { INITIAL_CREATE_TEAM_STATE } from "../types";
import {
  normalizeTeamDescription,
  TEAM_DESCRIPTION_MAX_LENGTH,
  TEAM_NAME_MAX_LENGTH,
  validateTeamDescription,
  validateTeamName,
} from "../validation";

interface ClientErrors {
  name?: string;
  description?: string;
}

export function CreateTeamForm() {
  const [state, formAction, isPending] = useActionState(
    createTeam,
    INITIAL_CREATE_TEAM_STATE,
  );
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [clientErrors, setClientErrors] = useState<ClientErrors>({});
  const [showServerFeedback, setShowServerFeedback] = useState(true);

  const nameError =
    clientErrors.name ??
    (showServerFeedback ? state.fieldErrors?.name : undefined);
  const descriptionError =
    clientErrors.description ??
    (showServerFeedback ? state.fieldErrors?.description : undefined);
  const formError = showServerFeedback ? state.formError : undefined;

  function handleNameChange(value: string) {
    setName(value);
    setClientErrors((errors) => ({ ...errors, name: undefined }));
    setShowServerFeedback(false);
  }

  function handleDescriptionChange(value: string) {
    setDescription(value);
    setClientErrors((errors) => ({ ...errors, description: undefined }));
    setShowServerFeedback(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (isPending) {
      event.preventDefault();
      return;
    }

    const errors: ClientErrors = {
      name: validateTeamName(name),
      description: validateTeamDescription(
        normalizeTeamDescription(description),
      ),
    };

    if (errors.name || errors.description) {
      event.preventDefault();
      setClientErrors(errors);
      setShowServerFeedback(false);
      return;
    }

    setClientErrors({});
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

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor="teamDescription">Description (optional)</Label>
          <span
            aria-hidden="true"
            className="text-xs text-foreground-secondary"
          >
            {description.length}/{TEAM_DESCRIPTION_MAX_LENGTH}
          </span>
        </div>
        <Textarea
          id="teamDescription"
          name="description"
          value={description}
          onChange={(event) => handleDescriptionChange(event.target.value)}
          placeholder="What is this team working on?"
          maxLength={TEAM_DESCRIPTION_MAX_LENGTH}
          disabled={isPending}
          aria-invalid={Boolean(descriptionError)}
          aria-describedby={
            descriptionError
              ? "teamDescription-error"
              : "teamDescription-help"
          }
        />
        {descriptionError ? (
          <p id="teamDescription-error" className="text-xs text-danger">
            {descriptionError}
          </p>
        ) : (
          <p
            id="teamDescription-help"
            className="text-xs leading-5 text-foreground-secondary"
          >
            Shown on your team card under the name.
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
          {isPending ? "Creating..." : "Create team"}
        </Button>
        <Link
          href="/teams"
          className="text-sm font-medium text-foreground-secondary transition hover:text-foreground"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
