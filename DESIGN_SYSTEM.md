# TeamFlow Design System

**Version:** 1.0
**Stack:** Next.js (App Router) + Tailwind CSS + shadcn/ui + Lucide icons
**Product:** Task and project management for student teams

---

## 1. Design Philosophy

**Clean, professional, structured, and trustworthy.**

| Principle | What it means in practice |
|---|---|
| **Clean** | Lots of whitespace, one clear action per screen, no decoration without purpose |
| **Professional** | Neutral surfaces, a single brand color, consistent components |
| **Structured** | Predictable layout, clear hierarchy, aligned grids (4px base) |
| **Trustworthy** | Readable text, accessible contrast, clear feedback for every action |

**Rules of thumb**
1. Content first. UI chrome should fade into the background.
2. One primary action per screen.
3. Never use color alone to communicate meaning. Pair it with an icon or label.
4. Prefer borders over shadows. Prefer consistency over novelty.
5. If a token exists, use it. Never hardcode hex values in components.

---

## 2. Color

### 2.1 Core palette

| Token | Name | Hex | Usage |
|---|---|---|---|
| `primary` | Indigo 600 | `#4F46E5` | Primary buttons, links, active nav, focus ring |
| `primary-hover` | Indigo 700 | `#4338CA` | Hover state of primary |
| `primary-active` | Indigo 800 | `#3730A3` | Pressed state of primary |
| `primary-strong` | Indigo (deep) | `#3323CC` | Active navigation text (app shell) |
| `primary-soft` | Indigo 50 | `#EEF2FF` | Selected rows, soft badges, active nav background |
| `primary-soft-border` | Indigo 200 | `#C7D2FE` | Border on selected/soft elements |
| `background` | Slate 50 | `#F8FAFC` | Page background |
| `surface` | White | `#FFFFFF` | Cards, modals, popovers, inputs |
| `surface-muted` | Slate 100 | `#F1F5F9` | Table headers, kanban columns, hover on rows |
| `border` | Slate 200 | `#E2E8F0` | Dividers, card borders, input borders |
| `border-strong` | Slate 300 | `#CBD5E1` | Input hover, emphasized dividers |
| `foreground` | Slate 900 | `#0F172A` | Headings, body text |
| `foreground-secondary` | Slate 500 | `#64748B` | Descriptions, labels, timestamps, placeholders |
| `foreground-strong-secondary` | Slate 600 | `#475569` | Secondary text on tinted backgrounds (needs more contrast) |
| `on-primary` | White | `#FFFFFF` | Text/icons on primary |

### 2.2 Semantic colors

| Role | Text/Icon | Background | Border |
|---|---|---|---|
| **Success** | `#15803D` | `#DCFCE7` | `#86EFAC` |
| **Warning** | `#B45309` | `#FEF3C7` | `#FCD34D` |
| **Danger** | `#DC2626` | `#FEE2E2` | `#FCA5A5` |
| **Info** | `#0369A1` | `#E0F2FE` | `#7DD3FC` |

Solid destructive button: background `#DC2626`, hover `#B91C1C`, text white.

The app shell also uses deeper pill surfaces (`success-surface`, `warning-surface`, `info-surface`, `danger-surface`) with matching `-strong` text tokens, plus `status-online` / `status-offline` for presence dots. These live in `globals.css` and are exposed as Tailwind utilities.

Dashboard metadata adds:

| Token | Hex | Usage |
|---|---|---|
| `danger-surface` | `#FFEDEA` | High-priority pill, overdue stat icon |
| `danger-strong` | `#93000B` | High-priority pill text |
| `positive` | `#12883E` | Positive deltas such as "+2 this week" |
| `due-today` | `#B36205` | "Today" due label on white surfaces |

### 2.3 Task status colors

| Status | Icon | Text/Icon | Background | Dot |
|---|---|---|---|---|
| To do | `Circle` | `#475569` | `#F1F5F9` | `#94A3B8` |
| In progress | `CircleDot` | `#B45309` | `#FEF3C7` | `#F59E0B` |
| In review | `Eye` | `#6D28D9` | `#EDE9FE` | `#8B5CF6` |
| Done | `CheckCircle2` | `#15803D` | `#DCFCE7` | `#22C55E` |
| Overdue | `AlertCircle` | `#DC2626` | `#FEE2E2` | `#EF4444` |

### 2.4 Task priority colors

| Priority | Icon | Text/Icon | Background |
|---|---|---|---|
| Low | `ArrowDown` | `#0F172A` | `#F1F5F9` |
| Medium | `Minus` | `#6E3900` | `#FFEDE3` |
| High | `ArrowUp` | `#93000B` | `#FFEDEA` |

### 2.5 Avatar colors (for users without a photo)

Use a deterministic color from the user's id or name. Text is always white.

`#4F46E5` `#0891B2` `#059669` `#D97706` `#DB2777` `#7C3AED` `#475569`

### 2.6 Accessibility (WCAG AA targets)

| Pair | Ratio | Result |
|---|---|---|
| `#0F172A` on `#FFFFFF` | ~17:1 | Pass (AAA) |
| `#64748B` on `#FFFFFF` | ~4.8:1 | Pass (AA) |
| `#64748B` on `#F8FAFC` | ~4.5:1 | Borderline. Use `#475569` for small text here |
| `#FFFFFF` on `#4F46E5` | ~6.3:1 | Pass (AA) |
| `#15803D` on `#DCFCE7` | ~4.9:1 | Pass (AA) |
| `#B45309` on `#FEF3C7` | ~4.8:1 | Pass (AA) |
| `#B36205` on `#FFFFFF` | 4.50:1 | Pass (AA, thin). Only use on white card surfaces |
| `#12883E` on `#FFFFFF` | 4.55:1 | Pass (AA) |
| `#93000B` on `#FFEDEA` | 8.3:1 | Pass (AAA) |

Avoid light variants (e.g. `#22C55E`, `#F59E0B`) for text. They fail contrast. Use them only for dots and decorative fills.

---

## 3. Typography

**Font family:** Inter (via `next/font/google`)
**Mono (code, IDs):** `ui-monospace, SFMono-Regular, Menlo, monospace`

### 3.1 Scale

| Style | Size | Line height | Weight | Letter spacing | Usage |
|---|---|---|---|---|---|
| Display | 40px / 2.5rem | 48px | 700 | -0.02em | Landing hero only |
| H1 | 32px / 2rem | 40px | 600 | -0.02em | Page title |
| H2 | 24px / 1.5rem | 32px | 600 | -0.01em | Section title |
| H3 | 18px / 1.125rem | 28px | 600 | 0 | Card title, modal title |
| Body | 16px / 1rem | 24px | 400 | 0 | Default text |
| Body small | 14px / 0.875rem | 20px | 400 | 0 | Table cells, descriptions |
| Body tight | 13px / 0.8125rem | 18px | 400 | 0 | Dense secondary rows (app shell) |
| Label | 14px / 0.875rem | 20px | 500 | 0 | Form labels, buttons, nav |
| Caption | 12px / 0.75rem | 16px | 400 | 0 | Timestamps, helper text, badges |

### 3.2 Rules
- Weights used: **400, 500, 600** (700 only for Display).
- Max line length for paragraphs: **65-75 characters**.
- Left-align text. Avoid justified text.
- Use sentence case everywhere ("Create project", not "Create Project").
- Minimum text size: **12px**.

---

## 4. Spacing and Layout

### 4.1 Spacing scale (4px base)

| Token | Value | Tailwind |
|---|---|---|
| `space-1` | 4px | `1` |
| `space-2` | 8px | `2` |
| `space-3` | 12px | `3` |
| `space-4` | 16px | `4` |
| `space-6` | 24px | `6` |
| `space-8` | 32px | `8` |
| `space-12` | 48px | `12` |
| `space-16` | 64px | `16` |

**Common uses:** icon-to-text gap 8px, form field gap 16px, card padding 16-24px, section gap 32px, page padding 24px (desktop) / 16px (mobile).

### 4.2 Breakpoints

| Name | Min width | Layout |
|---|---|---|
| `sm` | 640px | Large phones |
| `md` | 768px | Tablets, sidebar becomes collapsible |
| `lg` | 1024px | Desktop, sidebar visible |
| `xl` | 1280px | Wide desktop |

Design **mobile-first**. Student users often check tasks on their phone.

### 4.3 App shell

```
+-----------+--------------------------------------+
| Sidebar   |  Page header (breadcrumb + title)    |
| 256px     +--------------------------------------+
| brand     |  Page content                        |
| switcher  |  max-width 1280px, padding 24px      |
| nav       |                                      |
| user      |                                      |
+-----------+--------------------------------------+
```

- Sidebar: fixed 256px, white surface, 1px right border, brand + team switcher + nav + account menu (pinned to the bottom).
- Active nav item uses `primary-soft` background and `primary-strong` text; inactive items use `foreground-secondary` with a `surface-muted` hover.
- On mobile (`< lg`): the sidebar becomes a slide-over `Sheet`, opened from a 56px header bar.
- Page headers are full-bleed white with a bottom border; the content below uses `PageBody` (1280px wide, 32px vertical padding, 16–32px horizontal padding).

---

## 5. Shape, Elevation, and Motion

### 5.1 Radius

| Token | Value | Usage |
|---|---|---|
| `radius-sm` | 4px | Small labels, checkboxes |
| `radius-md` | 6px | Badges, inputs |
| `radius-lg` | 8px | Buttons, icons, team tiles |
| `radius-xl` | 12px | Cards and dashboard panels |
| `radius-full` | 9999px | Avatars, pills |

### 5.2 Borders

- Default: `1px solid #E2E8F0`
- Focus: 2px ring `#4F46E5` with 2px offset

### 5.3 Elevation

| Level | Shadow | Usage |
|---|---|---|
| 0 | none | Most surfaces (use border instead) |
| 1 | `0 1px 2px rgba(15,23,42,0.06)` | Cards on hover, kanban cards |
| 2 | `0 4px 12px rgba(15,23,42,0.08)` | Dropdowns, popovers |
| 3 | `0 12px 32px rgba(15,23,42,0.14)` | Modals, dragged items |

Dashboard-specific elevation:

| Token | Shadow | Usage |
|---|---|---|
| `shadow-stat` | `0 1px 1px rgba(0,0,0,0.05)` | Stat cards, active segmented-tab pill |
| `shadow-panel` | `0 1px 2px rgba(0,0,0,0.05)` | Main dashboard cards |

### 5.4 Motion

| Token | Duration | Easing | Usage |
|---|---|---|---|
| fast | 100ms | ease-out | Hover, color changes |
| base | 150-200ms | ease-in-out | Dropdowns, tabs, toggles |
| slow | 250-300ms | ease-in-out | Modals, drawers |

- Animate only `opacity`, `transform`, and colors.
- Respect `prefers-reduced-motion`: disable non-essential animation.

---

## 6. Iconography

- **Library:** Lucide (`lucide-react`), the default for shadcn/ui.
- **Sizes:** 16px (inline with small text), 20px (default), 24px (empty states, headers).
- **Stroke:** 1.5-2px. Keep it consistent.
- **Color:** inherits text color. Use `foreground-secondary` for decorative icons.
- Icon-only buttons **must** have an `aria-label` and a tooltip.

---

## 7. Components

### 7.1 Buttons

| Variant | Background | Text | Border | Usage |
|---|---|---|---|---|
| Primary | `#4F46E5` | White | none | Main action (one per screen) |
| Secondary | White | `#0F172A` | `#E2E8F0` | Secondary actions |
| Ghost | transparent | `#475569` | none | Toolbar, low-emphasis actions |
| Destructive | `#DC2626` | White | none | Delete, remove |
| Link | transparent | `#4F46E5` | none | Inline navigation |

| Size | Height | Padding X | Font |
|---|---|---|---|
| `sm` | 32px | 12px | 14px / 500 |
| `md` (default) | 40px | 16px | 14px / 500 |
| `lg` | 48px | 24px | 16px / 500 |

**States:** hover (darker shade), active (darkest), focus (2px indigo ring), disabled (50% opacity, `cursor-not-allowed`), loading (spinner replaces icon, keep width, disable click).

### 7.2 Inputs and forms

- Height 40px, radius 6px, border `#E2E8F0`, background white, text 14-16px.
- Placeholder color `#64748B` at ~80% (never use placeholder as a label).
- Hover: border `#CBD5E1`. Focus: border `#4F46E5` plus ring. Error: border `#DC2626` plus message.
- Label above the field (14px / 500), helper text below (12px, secondary).
- Error message: 12px, `#DC2626`, with an `AlertCircle` icon, placed under the field.
- Mark optional fields with "(optional)". Avoid asterisks on every field.
- Use 16px font on mobile inputs to prevent iOS zoom.

### 7.3 Cards

- Background white, border `#E2E8F0`, radius 12px, padding 16-24px.
- Interactive cards: hover shows elevation 1 and border `#CBD5E1`.
- Structure: title (H3), optional description (secondary), content, optional footer actions.


- White surface, border, radius 8px, padding 12px, gap 8px.
- Dragging: elevation 3, 2deg rotation optional, source slot shows dashed border.
- Overdue due date renders in `#DC2626` with an icon.
- Max 3 visible badges, then "+N".

### 7.5 Badges and status pills

- Height 20px, padding 0 8px, radius 6px (labels) or full (status), font 12px/500 with `0.1px` tracking.
- Always include a dot or an icon alongside the text for status.
- `Badge` variants: `primary`, `success`, `warning`, `info`, `danger`, `neutral` (soft surface + `-strong` text). The neutral variant uses `#0F172A` text.

### 7.6 Tables and lists

- Header row: `surface-muted` or `background` (dashboard task table), 12-14px / 500, `foreground-secondary`, uppercase optional.
- Row height 48px (comfortable) or 40px (compact). Border-bottom 1px.
- Hover row: `#F8FAFC`. Selected row: `primary-soft`.
- Numbers right-aligned. Text left-aligned.
- Always provide empty, loading (skeleton), and error states.

### 7.6.1 Kanban board

- Columns: width 300-320px, background `#F1F5F9`, radius 8px, padding 8px, horizontal scroll.
- Column header: status dot, name, count badge, add button.
- Gap between cards 8px, between columns 16px.

### 7.7 Navigation

- **Sidebar item:** height 36px, padding 0 12px, radius 6px, icon 20px, label 14/500.
  - Default: `#475569`. Hover: `#F1F5F9`. Active: background `#EEF2FF`, text `#4F46E5`.
- **Tabs:** two styles. Use a segmented control for dashboard filters (container `background`, active pill white with `shadow-stat`), and underline tabs for page-level sections (2px `#4F46E5` bottom border, `#0F172A` text).
- **Breadcrumbs:** 14px, separator `/` or chevron, current page in `#0F172A`.

### 7.8 Modals, dialogs, and drawers

- Overlay `rgba(15,23,42,0.5)`. Modal radius 12px, padding 24px, elevation 3.
- Widths: sm 400px, md 560px, lg 720px. Full-screen on mobile.
- Title (H3), description (secondary), footer with actions right-aligned: Secondary (Cancel) then Primary.
- Destructive confirmations: name the thing being deleted and use a Destructive button.
- Trap focus, close on `Esc`, return focus to the trigger.

### 7.9 Toasts and alerts

- **Toast:** bottom-right, 360px wide, auto-dismiss 4-5s (errors stay until dismissed). Use shadcn `sonner`.
- **Inline alert:** semantic background + border + icon + message. Use for page-level or form-level messages.
- Message formula: *what happened* + *what to do next*.

### 7.10 Avatars

- Sizes: 24 / 32 / 40 / 64px. Fully round. Fallback: initials on a deterministic color.
- Stacked group: overlap -8px with 2px white ring, max 3 visible, then "+N".

### 7.11 Empty, loading, and error states

| State | Pattern |
|---|---|
| **Empty** | 24px icon in a soft circle, H3 title, one-line description, one primary CTA. Friendly tone. Example: "No tasks yet. Create your first task to get your team moving." |
| **Loading** | Skeleton placeholders matching the final layout (`#E2E8F0` pulse). Avoid full-page spinners. |
| **Error** | Danger icon, plain-language message, "Try again" button. Never show raw error codes alone. |

### 7.12 Dropdowns and selects

- Menu: white, border, radius 8px, elevation 2, item height 36px, padding 0 8px.
- Item hover: `#F1F5F9`. Selected: check icon on the right.
- Keyboard navigable (arrows, `Enter`, `Esc`). Use shadcn `DropdownMenu` / `Select` / `Command`.

---

## 8. Page Patterns

| Page | Key elements |
|---|---|
| **Dashboard** | Greeting (H1), 3-4 stat cards, "My tasks due soon" list, recent activity, team progress |
| **Project board** | Header (title, members, filters), view switcher (Board / List), kanban columns |
| **Task detail** | Slide-over or modal: title, status, assignee, due date, priority, description, subtasks, comments, activity |
| **Team / members** | Table or card grid with avatar, name, role, invite button |
| **Settings** | Left sub-nav, sections in cards, save bar at the bottom |
| **Auth** | Centered card, max 400px, logo, form, single primary button |

**Page header pattern:** H1 on the left, primary action on the right, optional description under H1, 24px bottom margin.

---

## 9. Content and Voice

- **Tone:** friendly, clear, and encouraging. Never childish.
- Use plain words. "Add member", not "Provision user".
- Buttons start with a verb: "Create task", "Invite member", "Save changes".
- Error messages say how to fix the problem, not just what went wrong.
- Dates: relative for recent ("2 hours ago"), absolute for older ("Dec 10, 2026").
- Be consistent: pick one term and keep it (Project, Task, Member, Team).

---

## 10. Accessibility Checklist

- [ ] Text contrast at least 4.5:1 (3:1 for large text and UI components)
- [ ] Visible focus ring on every interactive element
- [ ] Full keyboard navigation (Tab order matches visual order)
- [ ] Status never relies on color alone (icon or label included)
- [ ] Touch targets at least 40x40px (44px preferred on mobile)
- [ ] Form inputs have real `<label>` elements
- [ ] Icon-only buttons have `aria-label`
- [ ] Modals trap focus and close with `Esc`
- [ ] `prefers-reduced-motion` respected
- [ ] Images have `alt` text (empty `alt=""` if decorative)
- [ ] Page has one `<h1>` and a logical heading order

---

## 11. Implementation (Next.js + Tailwind + shadcn/ui)

### 11.1 `app/globals.css`

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 210 40% 98%;          /* #F8FAFC */
    --foreground: 222 47% 11%;          /* #0F172A */

    --card: 0 0% 100%;                  /* #FFFFFF */
    --card-foreground: 222 47% 11%;

    --popover: 0 0% 100%;
    --popover-foreground: 222 47% 11%;

    --primary: 243 75% 59%;             /* #4F46E5 */
    --primary-foreground: 0 0% 100%;

    --secondary: 210 40% 96%;           /* #F1F5F9 */
    --secondary-foreground: 222 47% 11%;

    --muted: 210 40% 96%;               /* #F1F5F9 */
    --muted-foreground: 215 16% 47%;    /* #64748B */

    --accent: 226 100% 97%;             /* #EEF2FF */
    --accent-foreground: 243 75% 59%;

    --destructive: 0 72% 51%;           /* #DC2626 */
    --destructive-foreground: 0 0% 100%;

    --success: 142 72% 29%;             /* #15803D */
    --warning: 26 90% 37%;              /* #B45309 */
    --info: 201 96% 32%;                /* #0369A1 */

    --border: 214 32% 91%;              /* #E2E8F0 */
    --input: 214 32% 91%;
    --ring: 243 75% 59%;                /* #4F46E5 */

    --radius: 0.5rem;                   /* 8px */
  }

  * { @apply border-border; }
  body { @apply bg-background text-foreground antialiased; }
}
```

### 11.2 `tailwind.config.ts` (extend)

```ts
import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        success: "hsl(var(--success))",
        warning: "hsl(var(--warning))",
        info: "hsl(var(--info))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      boxShadow: {
        1: "0 1px 2px rgba(15,23,42,0.06)",
        2: "0 4px 12px rgba(15,23,42,0.08)",
        3: "0 12px 32px rgba(15,23,42,0.14)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;
```

### 11.3 `app/layout.tsx` (font)

```tsx
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
```

### 11.4 Status config (single source of truth)

```ts
// lib/task-config.ts
export const TASK_STATUS = {
  todo:        { label: "To do",       icon: "Circle",       text: "text-slate-600",  bg: "bg-slate-100", dot: "bg-slate-400" },
  in_progress: { label: "In progress", icon: "CircleDot",    text: "text-amber-700",  bg: "bg-amber-100", dot: "bg-amber-500" },
  in_review:   { label: "In review",   icon: "Eye",          text: "text-violet-700", bg: "bg-violet-100", dot: "bg-violet-500" },
  done:        { label: "Done",        icon: "CheckCircle2", text: "text-green-700",  bg: "bg-green-100", dot: "bg-green-500" },
} as const;

export const TASK_PRIORITY = {
  low:    { label: "Low",    icon: "ArrowDown", text: "text-slate-600",  bg: "bg-slate-100" },
  medium: { label: "Medium", icon: "Minus",     text: "text-amber-700",  bg: "bg-amber-100" },
  high:   { label: "High",   icon: "ArrowUp",   text: "text-orange-700", bg: "bg-orange-100" },
  urgent: { label: "Urgent", icon: "Flame",     text: "text-red-600",    bg: "bg-red-100" },
} as const;
```

### 11.5 shadcn/ui components to install first

```bash
npx shadcn@latest init
npx shadcn@latest add button input label textarea card badge avatar \
  dialog sheet dropdown-menu select tabs tooltip separator skeleton \
  sonner table checkbox popover calendar command form
```

---

## 12. Dark Mode (Phase 2, after launch)

Do not build now. When ready, keep the same structure and only override tokens under `.dark`:

| Token | Light | Dark (suggested) |
|---|---|---|
| background | `#F8FAFC` | `#0B1120` |
| surface/card | `#FFFFFF` | `#111827` |
| foreground | `#0F172A` | `#F1F5F9` |
| muted-foreground | `#64748B` | `#94A3B8` |
| border | `#E2E8F0` | `#1F2937` |
| primary | `#4F46E5` | `#6366F1` |

Re-check contrast for status colors in dark mode before shipping.

---

## 13. Governance

1. **Tokens only.** No raw hex or arbitrary values (`bg-[#123456]`) in components.
2. **Reuse before create.** Check shadcn/ui and existing components first.
3. **Document new components** here (purpose, variants, states) before using them in 3+ places.
4. **Review checklist before merging UI work:**
   - Uses tokens and the spacing scale
   - Has hover, focus, disabled, loading, empty, and error states
   - Works at 375px, 768px, and 1280px
   - Passes the accessibility checklist
5. **Changelog:** record changes at the bottom of this file.

### Changelog

| Version | Date | Notes |
|---|---|---|
| 1.0 | 2026-12-03 | Initial design system: Calm Focus (Indigo, Slate, Inter) |
| 1.1 | 2026-12-05 | Application shell: fixed 256px sidebar + mobile Sheet, `primary-strong` active nav, pill surface tokens, 13px `body-tight`, semantic Badge variants |