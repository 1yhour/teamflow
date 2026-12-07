import assert from "node:assert/strict";
import test from "node:test";

import {
  addDays,
  formatRelativeTime,
  formatShortDate,
  getDueState,
  getGreeting,
  getLocalDateOnly,
  isInCurrentWeek,
  isOverdue,
  isWithinNextDays,
  parseDateOnly,
} from "./dates.ts";

test("getLocalDateOnly keeps the local calendar day", () => {
  assert.equal(getLocalDateOnly(new Date(2026, 11, 6, 23, 59)), "2026-12-06");
  assert.equal(getLocalDateOnly(new Date(2026, 0, 1, 0, 0)), "2026-01-01");
});

test("parseDateOnly returns local midnight", () => {
  const date = parseDateOnly("2026-12-06");

  assert.equal(date.getFullYear(), 2026);
  assert.equal(date.getMonth(), 11);
  assert.equal(date.getDate(), 6);
  assert.equal(date.getHours(), 0);
});

test("addDays crosses month, year, and leap-day boundaries", () => {
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addDays("2026-03-01", -1), "2026-02-28");
  assert.equal(addDays("2028-02-28", 1), "2028-02-29");
  assert.equal(addDays("2028-02-29", 1), "2028-03-01");
});

test("formatShortDate uses a compact month and day", () => {
  assert.equal(formatShortDate("2026-12-06"), "Dec 6");
  assert.equal(formatShortDate("2026-01-31"), "Jan 31");
});

test("getDueState distinguishes overdue, today, upcoming, and none", () => {
  assert.deepEqual(getDueState(null, "todo", "2026-12-06"), {
    kind: "none",
    label: "No due date",
    dateLabel: null,
  });

  assert.deepEqual(getDueState("2026-12-05", "todo", "2026-12-06"), {
    kind: "overdue",
    label: "Dec 5 (Overdue)",
    dateLabel: "Dec 5",
  });

  assert.deepEqual(getDueState("2026-12-06", "in_progress", "2026-12-06"), {
    kind: "today",
    label: "Today",
    dateLabel: "Dec 6",
  });

  assert.deepEqual(getDueState("2026-12-07", "todo", "2026-12-06"), {
    kind: "upcoming",
    label: "Dec 7",
    dateLabel: "Dec 7",
  });
});

test("a completed task with a past due date is not overdue", () => {
  assert.equal(isOverdue("2026-12-05", "done", "2026-12-06"), false);
  assert.deepEqual(getDueState("2026-12-05", "done", "2026-12-06"), {
    kind: "upcoming",
    label: "Dec 5",
    dateLabel: "Dec 5",
  });
});

test("isOverdue only looks at open tasks due before today", () => {
  assert.equal(isOverdue("2026-12-05", "todo", "2026-12-06"), true);
  assert.equal(isOverdue("2026-12-05", "in_progress", "2026-12-06"), true);
  assert.equal(isOverdue("2026-12-06", "todo", "2026-12-06"), false);
  assert.equal(isOverdue(null, "todo", "2026-12-06"), false);
});

test("isWithinNextDays is inclusive of today", () => {
  assert.equal(isWithinNextDays("2026-12-06", "2026-12-06", 7), true);
  assert.equal(isWithinNextDays("2026-12-12", "2026-12-06", 7), true);
  assert.equal(isWithinNextDays("2026-12-13", "2026-12-06", 7), false);
  assert.equal(isWithinNextDays("2026-12-05", "2026-12-06", 7), false);
});

test("isInCurrentWeek runs Monday through Sunday", () => {
  // 2026-12-06 is a Sunday; that week starts on Monday 2026-11-30.
  assert.equal(isInCurrentWeek("2026-11-30", "2026-12-06"), true);
  assert.equal(isInCurrentWeek("2026-12-06", "2026-12-06"), true);
  assert.equal(isInCurrentWeek("2026-12-07", "2026-12-06"), false);
  assert.equal(isInCurrentWeek("2026-11-29", "2026-12-06"), false);
});

test("getGreeting changes at noon and 6pm", () => {
  assert.equal(getGreeting(new Date(2026, 11, 6, 0, 0)), "morning");
  assert.equal(getGreeting(new Date(2026, 11, 6, 11, 59)), "morning");
  assert.equal(getGreeting(new Date(2026, 11, 6, 12, 0)), "afternoon");
  assert.equal(getGreeting(new Date(2026, 11, 6, 17, 59)), "afternoon");
  assert.equal(getGreeting(new Date(2026, 11, 6, 18, 0)), "evening");
});

test("formatRelativeTime covers minutes through years", () => {
  const now = new Date("2026-12-06T12:00:00.000Z");

  assert.equal(formatRelativeTime("2026-12-06T11:59:30.000Z", now), "just now");
  assert.equal(formatRelativeTime("2026-12-06T11:45:00.000Z", now), "15 minutes ago");
  assert.equal(formatRelativeTime("2026-12-06T09:00:00.000Z", now), "3 hours ago");
  assert.equal(formatRelativeTime("2026-12-05T11:00:00.000Z", now), "yesterday");
  assert.equal(formatRelativeTime("2026-12-01T12:00:00.000Z", now), "5 days ago");
  assert.equal(formatRelativeTime("2026-11-15T12:00:00.000Z", now), "3 weeks ago");
  assert.equal(formatRelativeTime("2026-09-06T12:00:00.000Z", now), "3 months ago");
  assert.equal(formatRelativeTime("2024-12-06T12:00:00.000Z", now), "2 years ago");
  assert.equal(formatRelativeTime("not-a-date", now), "");
});
