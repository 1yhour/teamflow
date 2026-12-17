"use client";

import { useRouter } from "next/navigation";
import {
  useActionState,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

import { createMilestone } from "../actions";
import {
  INITIAL_MILESTONE_FORM_STATE,
  type MilestoneFormState,
} from "../types";
import {
  getMilestoneFieldErrors,
  MILESTONE_TITLE_MAX_LENGTH,
  milestoneFormSchema,
  type MilestoneFieldErrors,
} from "../validation";

interface AddMilestoneFormProps {
  teamId: string;
  projectId: string;
}

export function AddMilestoneForm({
  teamId,
  projectId,
}: AddMilestoneFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const boundCreateMilestone = useMemo(
    () => createMilestone.bind(null, teamId, projectId),
    [teamId, projectId],
  );
  const [state, formAction, isPending] = useActionState<
    MilestoneFormState,
    FormData
  >(boundCreateMilestone, INITIAL_MILESTONE_FORM_STATE);
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [clientErrors, setClientErrors] = useState<MilestoneFieldErrors>({});
  const [showServerFeedback, setShowServerFeedback] = useState(true);
  const hasHandledSuccess = useRef(false);
  const formId = useId();

  const titleInputId = `${formId}-title`;
  const titleDescriptionId = `${formId}-title-description`;
  const dueDateInputId = `${formId}-due-date`;
  const dueDateErrorId = `${formId}-due-date-error`;

  const titleError =
    clientErrors.title ??
    (showServerFeedback ? state.fieldErrors?.title : undefined);
  const dueDateError =
    clientErrors.dueDate ??
    (showServerFeedback ? state.fieldErrors?.dueDate : undefined);
  const formError = showServerFeedback ? state.formError : undefined;

  useEffect(() => {
    if (!state.formError) {
      return;
    }

    toast({
      title: "Couldn't add milestone",
      description: state.formError,
      variant: "error",
    });
  }, [state, toast]);

  useEffect(() => {
    if (!state.success || hasHandledSuccess.current) {
      return;
    }

    hasHandledSuccess.current = true;
    setTitle("");
    setDueDate("");
    setClientErrors({});
    setShowServerFeedback(true);
    toast({
      title: "Milestone added",
      description: "The milestone was added to the project.",
    });
    router.refresh();
  }, [router, state, toast]);

  function handleTitleChange(value: string) {
    setTitle(value);
    setClientErrors((errors) => ({ ...errors, title: undefined }));
    setShowServerFeedback(false);
  }

  function handleDueDateChange(value: string) {
    setDueDate(value);
    setClientErrors((errors) => ({ ...errors, dueDate: undefined }));
    setShowServerFeedback(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (isPending) {
      event.preventDefault();
      return;
    }

    const parsed = milestoneFormSchema.safeParse({ title, dueDate });

    if (!parsed.success) {
      event.preventDefault();
      setClientErrors(getMilestoneFieldErrors(parsed.error));
      setShowServerFeedback(false);
      return;
    }

    hasHandledSuccess.current = false;
    setClientErrors({});
    setShowServerFeedback(true);
  }

  return (
    <Card className="rounded-xl shadow-panel">
      <CardHeader className="border-b border-border">
        <CardTitle className="text-base leading-6 tracking-[-0.1px]">
          Add milestone
        </CardTitle>
        <CardDescription className="text-body-tight leading-[18px]">
          Create a checkpoint with a due date for this project.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form
          action={formAction}
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col gap-4"
        >
          {formError ? (
            <p
              role="alert"
              className="rounded-lg border border-danger-border bg-danger-soft px-3 py-2 text-[13px] leading-[18px] text-danger"
            >
              {formError}
            </p>
          ) : null}

          <div className="flex flex-col gap-2">
            <Label
              htmlFor={titleInputId}
              className="text-sm leading-5 font-medium text-foreground"
            >
              Title
            </Label>

            <Input
              id={titleInputId}
              name="title"
              value={title}
              onChange={(event) => handleTitleChange(event.target.value)}
              placeholder="e.g., Design review"
              autoComplete="off"
              maxLength={MILESTONE_TITLE_MAX_LENGTH}
              required
              aria-required="true"
              aria-invalid={Boolean(titleError)}
              aria-describedby={titleDescriptionId}
              disabled={isPending}
              className="h-10 rounded-lg px-3 text-sm"
            />

            <p
              id={titleDescriptionId}
              aria-live="polite"
              className={cn(
                "text-xs leading-4",
                titleError
                  ? "text-danger"
                  : "text-foreground-secondary",
              )}
            >
              {titleError ??
                `Use 1 to ${MILESTONE_TITLE_MAX_LENGTH} characters.`}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Label
              htmlFor={dueDateInputId}
              className="text-sm leading-5 font-medium text-foreground"
            >
              Due date
            </Label>

            <Input
              id={dueDateInputId}
              name="dueDate"
              type="date"
              value={dueDate}
              onChange={(event) => handleDueDateChange(event.target.value)}
              required
              aria-required="true"
              aria-invalid={Boolean(dueDateError)}
              aria-describedby={
                dueDateError ? dueDateErrorId : undefined
              }
              disabled={isPending}
              className="h-10 rounded-lg px-3 text-sm"
            />

            {dueDateError ? (
              <p
                id={dueDateErrorId}
                role="alert"
                className="text-xs leading-4 text-danger"
              >
                {dueDateError}
              </p>
            ) : (
              <p className="text-xs leading-4 text-foreground-secondary">
                Pick the date this milestone is due.
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={isPending}
            className="mt-1 h-10 w-full gap-2 rounded-lg"
          >
            {isPending ? (
              <Spinner aria-hidden="true" className="size-4" />
            ) : (
              <Plus aria-hidden="true" className="size-4" />
            )}
            {isPending ? "Adding..." : "Add milestone"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
