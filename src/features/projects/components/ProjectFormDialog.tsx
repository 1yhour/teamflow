"use client";

import {
  useActionState,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type RefObject,
} from "react";
import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

import {
  INITIAL_PROJECT_FORM_STATE,
  type ProjectFormState,
} from "../types";
import {
  getProjectFieldErrors,
  PROJECT_DESCRIPTION_MAX_LENGTH,
  PROJECT_NAME_MAX_LENGTH,
  projectFormSchema,
  type ProjectFieldErrors,
} from "../validation";

interface ProjectFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  submitLabel: string;
  pendingLabel: string;
  initialName?: string;
  initialDescription?: string;
  action: (
    previousState: ProjectFormState,
    formData: FormData,
  ) => Promise<ProjectFormState>;
  /** Element that opened the dialog; focus returns here when it closes. */
  returnFocusTo: RefObject<HTMLElement | null>;
  onSaved: () => void;
  onError?: (message: string) => void;
}

/**
 * Shared create/rename dialog. Both flows use the same Zod schema on the
 * client and server; only the bound server action and initial values differ.
 */
export function ProjectFormDialog({
  open,
  onOpenChange,
  title,
  description,
  submitLabel,
  pendingLabel,
  initialName = "",
  initialDescription = "",
  action,
  returnFocusTo,
  onSaved,
  onError,
}: ProjectFormDialogProps) {
  const nameInputRef = useRef<HTMLInputElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleOpenChange(nextOpen: boolean) {
    // Keep the dialog open while the request is in flight so the user cannot
    // lose the result or submit twice.
    if (!nextOpen && isSubmitting) {
      return;
    }

    if (nextOpen) {
      setIsSubmitting(false);
    }

    onOpenChange(nextOpen);
  }

  function handleSaved() {
    setIsSubmitting(false);
    onSaved();
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        initialFocus={() => nameInputRef.current}
        finalFocus={() => {
          const element = returnFocusTo.current;

          return element?.isConnected ? element : true;
        }}
      >
        <ProjectFormDialogBody
          title={title}
          description={description}
          submitLabel={submitLabel}
          pendingLabel={pendingLabel}
          initialName={initialName}
          initialDescription={initialDescription}
          action={action}
          nameInputRef={nameInputRef}
          onClose={() => handleOpenChange(false)}
          onSaved={handleSaved}
          onSubmittingChange={setIsSubmitting}
          onError={onError}
        />
      </DialogContent>
    </Dialog>
  );
}

interface ProjectFormDialogBodyProps {
  title: string;
  description: string;
  submitLabel: string;
  pendingLabel: string;
  initialName: string;
  initialDescription: string;
  action: (
    previousState: ProjectFormState,
    formData: FormData,
  ) => Promise<ProjectFormState>;
  nameInputRef: RefObject<HTMLInputElement | null>;
  onClose: () => void;
  onSaved: () => void;
  onSubmittingChange: (isSubmitting: boolean) => void;
  onError?: (message: string) => void;
}

function ProjectFormDialogBody({
  title,
  description,
  submitLabel,
  pendingLabel,
  initialName,
  initialDescription,
  action,
  nameInputRef,
  onClose,
  onSaved,
  onSubmittingChange,
  onError,
}: ProjectFormDialogBodyProps) {
  const [state, formAction, isPending] = useActionState(
    action,
    INITIAL_PROJECT_FORM_STATE,
  );
  const [name, setName] = useState(initialName);
  const [projectDescription, setProjectDescription] =
    useState(initialDescription);
  const [clientErrors, setClientErrors] = useState<ProjectFieldErrors>({});
  const [showServerFeedback, setShowServerFeedback] = useState(true);
  const hasHandledSuccess = useRef(false);
  const formId = useId();

  const nameInputId = `${formId}-name`;
  const nameDescriptionId = `${formId}-name-description`;
  const descriptionInputId = `${formId}-description`;
  const descriptionErrorId = `${formId}-description-error`;

  const nameError =
    clientErrors.name ??
    (showServerFeedback ? state.fieldErrors?.name : undefined);
  const descriptionError =
    clientErrors.description ??
    (showServerFeedback ? state.fieldErrors?.description : undefined);
  const formError = showServerFeedback ? state.formError : undefined;

  useEffect(() => {
    onSubmittingChange(isPending);
  }, [isPending, onSubmittingChange]);

  useEffect(() => {
    if (!state.formError) {
      return;
    }

    onError?.(state.formError);
  }, [state, onError]);

  useEffect(() => {
    if (!state.success || hasHandledSuccess.current) {
      return;
    }

    hasHandledSuccess.current = true;
    onSaved();
  }, [state.success, onSaved]);

  function handleNameChange(value: string) {
    setName(value);
    setClientErrors((errors) => ({ ...errors, name: undefined }));
    setShowServerFeedback(false);
  }

  function handleDescriptionChange(value: string) {
    setProjectDescription(value);
    setClientErrors((errors) => ({ ...errors, description: undefined }));
    setShowServerFeedback(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (isPending) {
      event.preventDefault();
      return;
    }

    const parsed = projectFormSchema.safeParse({
      name,
      description: projectDescription,
    });

    if (!parsed.success) {
      event.preventDefault();
      setClientErrors(getProjectFieldErrors(parsed.error));
      setShowServerFeedback(false);
      return;
    }

    setClientErrors({});
    setShowServerFeedback(true);
  }

  return (
    <>
      <header className="border-b border-border px-6 pt-5 pb-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1 space-y-1">
            <DialogTitle className="text-xl leading-7 font-semibold tracking-[-0.3px] text-foreground">
              {title}
            </DialogTitle>
            <DialogDescription className="text-[13px] leading-[18px] text-foreground-secondary">
              {description}
            </DialogDescription>
          </div>

          <DialogClose
            aria-label="Close dialog"
            disabled={isPending}
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="size-8 shrink-0 rounded-lg text-foreground-secondary"
              />
            }
          >
            <X aria-hidden="true" className="size-5" />
          </DialogClose>
        </div>
      </header>

      <form
        action={formAction}
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-5 p-6"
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
          <div className="flex items-center justify-between gap-3">
            <Label
              htmlFor={nameInputId}
              className="text-sm leading-5 font-medium text-foreground"
            >
              Project name
            </Label>
            <span
              aria-hidden="true"
              className="text-xs leading-4 font-medium tracking-[0.1px] text-foreground-secondary"
            >
              Required
            </span>
          </div>

          <Input
            ref={nameInputRef}
            id={nameInputId}
            name="name"
            value={name}
            onChange={(event) => handleNameChange(event.target.value)}
            placeholder="e.g., Campus events app"
            autoComplete="off"
            maxLength={PROJECT_NAME_MAX_LENGTH}
            required
            aria-required="true"
            aria-invalid={Boolean(nameError)}
            aria-describedby={nameDescriptionId}
            disabled={isPending}
            className="h-[38px] rounded-lg px-[13px] text-sm"
          />

          <p
            id={nameDescriptionId}
            aria-live="polite"
            className={cn(
              "text-[13px] leading-[18px]",
              nameError ? "text-danger" : "text-foreground-secondary",
            )}
          >
            {nameError ??
              `Use 1 to ${PROJECT_NAME_MAX_LENGTH} characters for the project name.`}
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-3">
            <Label
              htmlFor={descriptionInputId}
              className="text-sm leading-5 font-medium text-foreground"
            >
              Description
            </Label>
            <span
              aria-hidden="true"
              className="text-xs leading-4 font-medium tracking-[0.1px] text-foreground-secondary"
            >
              Optional
            </span>
          </div>

          <Textarea
            id={descriptionInputId}
            name="description"
            value={projectDescription}
            onChange={(event) => handleDescriptionChange(event.target.value)}
            placeholder="What is this project about?"
            maxLength={PROJECT_DESCRIPTION_MAX_LENGTH}
            aria-invalid={Boolean(descriptionError)}
            aria-describedby={
              descriptionError ? descriptionErrorId : undefined
            }
            disabled={isPending}
            rows={3}
            className="h-[78px] min-h-0 resize-none rounded-lg px-[13px] py-2 text-sm leading-5"
          />

          {descriptionError ? (
            <p
              id={descriptionErrorId}
              role="alert"
              className="text-[13px] leading-[18px] text-danger"
            >
              {descriptionError}
            </p>
          ) : null}
        </div>

        <div className="flex flex-nowrap items-center justify-end gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isPending}
            className="h-[38px] shrink-0 rounded-lg bg-card px-4"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isPending}
            className="h-[38px] shrink-0 gap-2 rounded-lg px-[15px]"
          >
            {isPending ? (
              <Spinner aria-hidden="true" className="size-4" />
            ) : null}
            {isPending ? pendingLabel : submitLabel}
          </Button>
        </div>
      </form>
    </>
  );
}
