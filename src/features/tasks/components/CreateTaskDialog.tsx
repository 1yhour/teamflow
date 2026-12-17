"use client";

import {
  useActionState,
  useEffect,
  useId,
  useMemo,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";

import { createTask } from "../actions";
import {
  INITIAL_TASK_FORM_STATE,
  type TaskAssigneeOption,
  type TaskFormState,
  type TaskMilestoneOption,
} from "../types";
import {
  getTaskFieldErrors,
  TASK_DESCRIPTION_MAX_LENGTH,
  TASK_TITLE_MAX_LENGTH,
  taskFormSchema,
  type TaskFieldErrors,
  type TaskPriority,
} from "../validation";

const UNASSIGNED_VALUE = "__unassigned__";
const NO_MILESTONE_VALUE = "__no_milestone__";

const PRIORITY_ITEMS: { label: string; value: TaskPriority }[] = [
  { label: "Low", value: "low" },
  { label: "Medium", value: "medium" },
  { label: "High", value: "high" },
];

const SELECT_TRIGGER_CLASSNAME =
  "h-10 w-full min-w-0 rounded-lg border border-input bg-card px-3 text-sm text-foreground hover:border-border-strong focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-50 aria-invalid:border-destructive data-[size=default]:h-10";
const SELECT_CONTENT_CLASSNAME = "p-1";
const SELECT_ITEM_CLASSNAME = "h-9 py-2 pl-2.5";

interface CreateTaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  projectName: string;
  teamName: string;
  members: TaskAssigneeOption[];
  membersError: string | null;
  milestones: TaskMilestoneOption[];
  /** Element that opened the dialog; focus returns here when it closes. */
  returnFocusTo: RefObject<HTMLElement | null>;
  onCreated: () => void;
}

/**
 * Create Task dialog. Client and server share the same Zod schema, and the
 * fields are submitted to a bound server action that derives `team_id` and
 * `created_by` in the database.
 */
export function CreateTaskDialog({
  open,
  onOpenChange,
  projectId,
  projectName,
  teamName,
  members,
  membersError,
  milestones,
  returnFocusTo,
  onCreated,
}: CreateTaskDialogProps) {
  const titleInputRef = useRef<HTMLInputElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const boundCreateTask = useMemo(
    () => createTask.bind(null, projectId),
    [projectId],
  );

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

  function handleCreated() {
    setIsSubmitting(false);
    onCreated();
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="max-w-[512px]"
        initialFocus={() => titleInputRef.current}
        finalFocus={() => {
          const element = returnFocusTo.current;

          return element?.isConnected ? element : true;
        }}
      >
        <CreateTaskDialogBody
          titleInputRef={titleInputRef}
          projectName={projectName}
          teamName={teamName}
          members={members}
          membersError={membersError}
          milestones={milestones}
          action={boundCreateTask}
          onClose={() => handleOpenChange(false)}
          onCreated={handleCreated}
          onSubmittingChange={setIsSubmitting}
        />
      </DialogContent>
    </Dialog>
  );
}

interface CreateTaskDialogBodyProps {
  titleInputRef: RefObject<HTMLInputElement | null>;
  projectName: string;
  teamName: string;
  members: TaskAssigneeOption[];
  membersError: string | null;
  milestones: TaskMilestoneOption[];
  action: (
    previousState: TaskFormState,
    formData: FormData,
  ) => Promise<TaskFormState>;
  onClose: () => void;
  onCreated: () => void;
  onSubmittingChange: (isSubmitting: boolean) => void;
}

function CreateTaskDialogBody({
  titleInputRef,
  projectName,
  teamName,
  members,
  membersError,
  milestones,
  action,
  onClose,
  onCreated,
  onSubmittingChange,
}: CreateTaskDialogBodyProps) {
  const { toast } = useToast();
  const [state, formAction, isPending] = useActionState<
    TaskFormState,
    FormData
  >(action, INITIAL_TASK_FORM_STATE);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [dueDate, setDueDate] = useState("");
  const [milestoneId, setMilestoneId] = useState("");
  const [clientErrors, setClientErrors] = useState<TaskFieldErrors>({});
  const [showServerFeedback, setShowServerFeedback] = useState(true);
  const hasHandledSuccess = useRef(false);
  const formId = useId();

  const titleInputId = `${formId}-title`;
  const titleLabelId = `${formId}-title-label`;
  const titleErrorId = `${formId}-title-error`;
  const descriptionInputId = `${formId}-description`;
  const descriptionLabelId = `${formId}-description-label`;
  const descriptionErrorId = `${formId}-description-error`;
  const assigneeSelectId = `${formId}-assignee`;
  const assigneeLabelId = `${formId}-assignee-label`;
  const assigneeErrorId = `${formId}-assignee-error`;
  const prioritySelectId = `${formId}-priority`;
  const priorityLabelId = `${formId}-priority-label`;
  const priorityErrorId = `${formId}-priority-error`;
  const dueDateInputId = `${formId}-due-date`;
  const dueDateLabelId = `${formId}-due-date-label`;
  const dueDateErrorId = `${formId}-due-date-error`;
  const milestoneSelectId = `${formId}-milestone`;
  const milestoneLabelId = `${formId}-milestone-label`;
  const milestoneErrorId = `${formId}-milestone-error`;

  const titleError =
    clientErrors.title ??
    (showServerFeedback ? state.fieldErrors?.title : undefined);
  const descriptionError =
    clientErrors.description ??
    (showServerFeedback ? state.fieldErrors?.description : undefined);
  const assigneeError =
    clientErrors.assigneeId ??
    (showServerFeedback ? state.fieldErrors?.assigneeId : undefined);
  const priorityError =
    clientErrors.priority ??
    (showServerFeedback ? state.fieldErrors?.priority : undefined);
  const dueDateError =
    clientErrors.dueDate ??
    (showServerFeedback ? state.fieldErrors?.dueDate : undefined);
  const milestoneError =
    clientErrors.milestoneId ??
    (showServerFeedback ? state.fieldErrors?.milestoneId : undefined);
  const formError = showServerFeedback ? state.formError : undefined;

  const assigneeItems = useMemo<{ label: string; value: string }[]>(
    () => [
      { label: "Unassigned", value: UNASSIGNED_VALUE },
      ...members.map((member) => ({
        label: member.displayName,
        value: member.id,
      })),
    ],
    [members],
  );

  const milestoneItems = useMemo<{ label: string; value: string }[]>(
    () => [
      { label: "No milestone", value: NO_MILESTONE_VALUE },
      ...milestones.map((milestone) => ({
        label: milestone.title,
        value: milestone.id,
      })),
    ],
    [milestones],
  );

  const assigneeValue =
    assigneeId.length > 0 ? assigneeId : UNASSIGNED_VALUE;
  const milestoneValue =
    milestoneId.length > 0 ? milestoneId : NO_MILESTONE_VALUE;

  useEffect(() => {
    onSubmittingChange(isPending);
  }, [isPending, onSubmittingChange]);

  useEffect(() => {
    if (!state.formError) {
      return;
    }

    toast({
      title: "Couldn't create task",
      description: state.formError,
      variant: "error",
    });
  }, [state, toast]);

  useEffect(() => {
    if (!state.success || hasHandledSuccess.current) {
      return;
    }

    hasHandledSuccess.current = true;
    toast({
      title: "Task created",
      description: `The task was added to ${projectName}.`,
    });
    onCreated();
  }, [onCreated, projectName, state, toast]);

  function clearFieldError(field: keyof TaskFieldErrors) {
    setClientErrors((errors) => ({ ...errors, [field]: undefined }));
    setShowServerFeedback(false);
  }

  function handleTitleChange(value: string) {
    setTitle(value);
    clearFieldError("title");
  }

  function handleDescriptionChange(value: string) {
    setDescription(value);
    clearFieldError("description");
  }

  function handleAssigneeChange(value: string | null) {
    const nextAssigneeId =
      value && value !== UNASSIGNED_VALUE ? value : "";
    setAssigneeId(nextAssigneeId);
    clearFieldError("assigneeId");
  }

  function handlePriorityChange(value: TaskPriority | null) {
    if (value === "low" || value === "medium" || value === "high") {
      setPriority(value);
      clearFieldError("priority");
    }
  }

  function handleDueDateChange(value: string) {
    setDueDate(value);
    clearFieldError("dueDate");
  }

  function handleMilestoneChange(value: string | null) {
    const nextMilestoneId =
      value && value !== NO_MILESTONE_VALUE ? value : "";
    setMilestoneId(nextMilestoneId);
    clearFieldError("milestoneId");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (isPending) {
      event.preventDefault();
      return;
    }

    const parsed = taskFormSchema.safeParse({
      title,
      description,
      assigneeId,
      priority,
      dueDate,
      milestoneId,
    });

    if (!parsed.success) {
      event.preventDefault();
      setClientErrors(getTaskFieldErrors(parsed.error));
      setShowServerFeedback(false);
      return;
    }

    hasHandledSuccess.current = false;
    setClientErrors({});
    setShowServerFeedback(true);
  }

  return (
    <>
      <header className="border-b border-border px-6 pt-5 pb-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1 space-y-1">
            <DialogTitle className="text-xl leading-7 font-semibold tracking-[-0.3px] text-foreground">
              Create task
            </DialogTitle>
            <DialogDescription className="text-[13px] leading-[18px] text-foreground-secondary">
              Add a task to {projectName} in {teamName}.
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
        className="flex flex-col gap-4 p-6"
      >
        {formError ? (
          <p
            role="alert"
            className="rounded-lg border border-danger-border bg-danger-soft px-3 py-2 text-[13px] leading-[18px] text-danger"
          >
            {formError}
          </p>
        ) : null}

        {membersError ? (
          <p
            role="status"
            className="rounded-lg border border-warning-border bg-warning-soft px-3 py-2 text-[13px] leading-[18px] text-warning"
          >
            {membersError} You can still create the task unassigned.
          </p>
        ) : null}

        <div className="flex flex-col gap-2">
          <FieldHeader
            labelId={titleLabelId}
            htmlFor={titleInputId}
            label="Title"
            marker="Required"
          />

          <Input
            ref={titleInputRef}
            id={titleInputId}
            name="title"
            value={title}
            onChange={(event) => handleTitleChange(event.target.value)}
            placeholder="e.g., Design homepage hero"
            autoComplete="off"
            maxLength={TASK_TITLE_MAX_LENGTH}
            required
            aria-required="true"
            aria-invalid={Boolean(titleError)}
            aria-describedby={titleError ? titleErrorId : undefined}
            disabled={isPending}
            className="h-10 rounded-lg px-[13px] text-sm"
          />

          {titleError ? (
            <p
              id={titleErrorId}
              role="alert"
              className="text-[13px] leading-[18px] text-danger"
            >
              {titleError}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2">
          <FieldHeader
            labelId={descriptionLabelId}
            htmlFor={descriptionInputId}
            label="Description"
            marker="Optional"
          />

          <Textarea
            id={descriptionInputId}
            name="description"
            value={description}
            onChange={(event) => handleDescriptionChange(event.target.value)}
            placeholder="Add details, links, or acceptance criteria."
            maxLength={TASK_DESCRIPTION_MAX_LENGTH}
            aria-invalid={Boolean(descriptionError)}
            aria-describedby={
              descriptionError ? descriptionErrorId : undefined
            }
            disabled={isPending}
            rows={3}
            className="h-[82px] min-h-0 resize-none rounded-lg px-[13px] py-2 text-sm leading-5"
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

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-2">
            <FieldHeader
              labelId={assigneeLabelId}
              htmlFor={assigneeSelectId}
              label="Assignee"
            />

            <Select
              items={assigneeItems}
              value={assigneeValue}
              onValueChange={handleAssigneeChange}
              disabled={isPending}
            >
              <SelectTrigger
                id={assigneeSelectId}
                type="button"
                aria-labelledby={assigneeLabelId}
                aria-invalid={Boolean(assigneeError)}
                aria-describedby={
                  assigneeError ? assigneeErrorId : undefined
                }
                className={SELECT_TRIGGER_CLASSNAME}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent
                side="bottom"
                align="start"
                sideOffset={4}
                alignItemWithTrigger={false}
                className={SELECT_CONTENT_CLASSNAME}
              >
                <SelectItem
                  value={UNASSIGNED_VALUE}
                  className={SELECT_ITEM_CLASSNAME}
                >
                  Unassigned
                </SelectItem>
                {members.map((member) => (
                  <SelectItem
                    key={member.id}
                    value={member.id}
                    className={SELECT_ITEM_CLASSNAME}
                  >
                    {member.displayName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <input type="hidden" name="assigneeId" value={assigneeId} />

            {assigneeError ? (
              <p
                id={assigneeErrorId}
                role="alert"
                className="text-[13px] leading-[18px] text-danger"
              >
                {assigneeError}
              </p>
            ) : null}
          </div>

          <div className="flex min-w-0 flex-col gap-2">
            <FieldHeader
              labelId={priorityLabelId}
              htmlFor={prioritySelectId}
              label="Priority"
            />

            <Select
              items={PRIORITY_ITEMS}
              value={priority}
              onValueChange={handlePriorityChange}
              disabled={isPending}
            >
              <SelectTrigger
                id={prioritySelectId}
                type="button"
                aria-labelledby={priorityLabelId}
                aria-invalid={Boolean(priorityError)}
                aria-describedby={priorityError ? priorityErrorId : undefined}
                className={SELECT_TRIGGER_CLASSNAME}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent
                side="bottom"
                align="start"
                sideOffset={4}
                alignItemWithTrigger={false}
                className={SELECT_CONTENT_CLASSNAME}
              >
                {PRIORITY_ITEMS.map((item) => (
                  <SelectItem
                    key={item.value}
                    value={item.value}
                    className={SELECT_ITEM_CLASSNAME}
                  >
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <input type="hidden" name="priority" value={priority} />

            {priorityError ? (
              <p
                id={priorityErrorId}
                role="alert"
                className="text-[13px] leading-[18px] text-danger"
              >
                {priorityError}
              </p>
            ) : null}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-2">
            <FieldHeader
              labelId={dueDateLabelId}
              htmlFor={dueDateInputId}
              label="Due date"
            />

            <Input
              id={dueDateInputId}
              name="dueDate"
              type="date"
              value={dueDate}
              onChange={(event) => handleDueDateChange(event.target.value)}
              aria-invalid={Boolean(dueDateError)}
              aria-describedby={dueDateError ? dueDateErrorId : undefined}
              disabled={isPending}
              className="h-10 rounded-lg px-[13px] text-sm"
            />

            {dueDateError ? (
              <p
                id={dueDateErrorId}
                role="alert"
                className="text-[13px] leading-[18px] text-danger"
              >
                {dueDateError}
              </p>
            ) : null}
          </div>

          <div className="flex min-w-0 flex-col gap-2">
            <FieldHeader
              labelId={milestoneLabelId}
              htmlFor={milestoneSelectId}
              label="Milestone"
              marker="Optional"
            />

            <Select
              items={milestoneItems}
              value={milestoneValue}
              onValueChange={handleMilestoneChange}
              disabled={isPending}
            >
              <SelectTrigger
                id={milestoneSelectId}
                type="button"
                aria-labelledby={milestoneLabelId}
                aria-invalid={Boolean(milestoneError)}
                aria-describedby={
                  milestoneError ? milestoneErrorId : undefined
                }
                className={SELECT_TRIGGER_CLASSNAME}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent
                side="bottom"
                align="start"
                sideOffset={4}
                alignItemWithTrigger={false}
                className={SELECT_CONTENT_CLASSNAME}
              >
                <SelectItem
                  value={NO_MILESTONE_VALUE}
                  className={SELECT_ITEM_CLASSNAME}
                >
                  No milestone
                </SelectItem>
                {milestones.map((milestone) => (
                  <SelectItem
                    key={milestone.id}
                    value={milestone.id}
                    className={SELECT_ITEM_CLASSNAME}
                  >
                    {milestone.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <input type="hidden" name="milestoneId" value={milestoneId} />

            {milestoneError ? (
              <p
                id={milestoneErrorId}
                role="alert"
                className="text-[13px] leading-[18px] text-danger"
              >
                {milestoneError}
              </p>
            ) : null}
          </div>
        </div>

        <div className="mt-2 flex items-center justify-end gap-3 border-t border-border pt-4">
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
            {isPending ? "Creating..." : "Create task"}
          </Button>
        </div>
      </form>
    </>
  );
}

function FieldHeader({
  labelId,
  htmlFor,
  label,
  marker,
}: {
  labelId: string;
  htmlFor: string;
  label: string;
  marker?: string;
}) {
  return (
    <div className="flex min-h-5 items-center justify-between gap-3">
      <Label
        id={labelId}
        htmlFor={htmlFor}
        className="text-sm leading-5 font-medium text-foreground"
      >
        {label}
      </Label>
      {marker ? (
        <span
          aria-hidden="true"
          className="text-xs leading-4 font-medium tracking-[0.1px] text-foreground-secondary"
        >
          {marker}
        </span>
      ) : null}
    </div>
  );
}
