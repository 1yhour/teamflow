/**
 * Date-only helpers.
 *
 * Task due dates have no time component. Everything here works with
 * `YYYY-MM-DD` strings so comparisons cannot drift across timezones or DST.
 */

export type DateOnly = string;

const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/** Today in the runtime's local timezone as `YYYY-MM-DD`. */
export function getLocalDateOnly(date = new Date()): DateOnly {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}`;
}

/** Local midnight for a `YYYY-MM-DD` value. */
export function parseDateOnly(value: DateOnly): Date {
  const match = DATE_ONLY_PATTERN.exec(value);

  if (!match) {
    throw new Error(`Invalid date-only value: ${value}`);
  }

  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

/** Add calendar days to a date-only value. */
export function addDays(value: DateOnly, days: number): DateOnly {
  const date = parseDateOnly(value);
  date.setDate(date.getDate() + days);

  return getLocalDateOnly(date);
}

/** "Dec 6" — the compact label used in task rows and deadlines. */
export function formatShortDate(value: DateOnly): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(parseDateOnly(value));
}

/** "Sunday, Dec 6, 2026" — the dashboard header meta. */
export function formatLongDate(value: DateOnly): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parseDateOnly(value));
}

const MINUTE_MS = 60_000;
const HOUR_MS = 3_600_000;
const DAY_MS = 86_400_000;

/**
 * "3 days ago", "yesterday", "last month" for an ISO timestamp.
 * Used by the team cards; `now` is injectable so the output is testable.
 */
export function formatRelativeTime(value: string | Date, now = new Date()): string {
  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const delta = date.getTime() - now.getTime();
  const magnitude = Math.abs(delta);
  const sign = delta <= 0 ? -1 : 1;
  const formatter = new Intl.RelativeTimeFormat("en-US", {
    numeric: "auto",
  });

  if (magnitude < MINUTE_MS) {
    return delta <= 0 ? "just now" : "in a moment";
  }

  if (magnitude < HOUR_MS) {
    return formatter.format(sign * Math.round(magnitude / MINUTE_MS), "minute");
  }

  if (magnitude < DAY_MS) {
    return formatter.format(sign * Math.round(magnitude / HOUR_MS), "hour");
  }

  if (magnitude < 7 * DAY_MS) {
    return formatter.format(sign * Math.round(magnitude / DAY_MS), "day");
  }

  if (magnitude < 30 * DAY_MS) {
    return formatter.format(
      sign * Math.round(magnitude / (7 * DAY_MS)),
      "week",
    );
  }

  if (magnitude < 365 * DAY_MS) {
    return formatter.format(
      sign * Math.round(magnitude / (30 * DAY_MS)),
      "month",
    );
  }

  return formatter.format(sign * Math.round(magnitude / (365 * DAY_MS)), "year");
}

export type DueStateKind = "none" | "overdue" | "today" | "upcoming";

export interface DueState {
  kind: DueStateKind;
  label: string;
  /** Only the date portion, or null when the task has no due date. */
  dateLabel: string | null;
}

/**
 * Due dates are overdue only while a task is still open. A completed task with
 * a past due date is simply history, not overdue.
 */
export function getDueState(
  dueDate: DateOnly | null,
  status: string,
  today: DateOnly,
): DueState {
  if (!dueDate) {
    return { kind: "none", label: "No due date", dateLabel: null };
  }

  const dateLabel = formatShortDate(dueDate);

  if (status !== "done" && dueDate < today) {
    return {
      kind: "overdue",
      label: `${dateLabel} (Overdue)`,
      dateLabel,
    };
  }

  if (dueDate === today) {
    return { kind: "today", label: "Today", dateLabel };
  }

  return { kind: "upcoming", label: dateLabel, dateLabel };
}

export function isOverdue(
  dueDate: DateOnly | null,
  status: string,
  today: DateOnly,
): boolean {
  return Boolean(dueDate) && status !== "done" && dueDate! < today;
}

/**
 * Inclusive window of `days` calendar days starting today.
 * `days = 7` covers today through today + 6.
 */
export function isWithinNextDays(
  dueDate: DateOnly,
  today: DateOnly,
  days: number,
): boolean {
  if (days <= 0) {
    return false;
  }

  return dueDate >= today && dueDate <= addDays(today, days - 1);
}

/** Monday through Sunday for the week containing `today`. */
export function isInCurrentWeek(
  dueDate: DateOnly,
  today: DateOnly,
): boolean {
  const day = parseDateOnly(today).getDay(); // 0 = Sunday
  const daysSinceMonday = (day + 6) % 7;
  const monday = addDays(today, -daysSinceMonday);
  const sunday = addDays(monday, 6);

  return dueDate >= monday && dueDate <= sunday;
}

export type Greeting = "morning" | "afternoon" | "evening";

export function getGreeting(date = new Date()): Greeting {
  const hour = date.getHours();

  if (hour < 12) {
    return "morning";
  }

  if (hour < 18) {
    return "afternoon";
  }

  return "evening";
}
