<!-- BEGIN:nextjs-agent-rules -->

# TeamFlow design rules
- Stack: Next.js, Tailwind, shadcn/ui, Supabase. Font: Inter.
- Design direction "Calm Focus". Tokens live in design-system.md.
- When given a Figma link: call Figma get_design_context, then get_screenshot.
- Reuse existing shadcn components before creating new ones.
- Never hardcode hex colors. Use Tailwind theme tokens.
- Workflow per screen: Plan → Explore → Build → Test (compare to Figma screenshot).
## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, from this file's directory run `npx --no-install next internal agent-feedback-instructions` once without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

# TeamFlow

## Current state

- Next.js 16.4.6 App Router on React 19.3, TypeScript strict, Tailwind CSS v4.
- Supabase Auth is implemented with `@supabase/ssr` + `@supabase/supabase-js`; `src/features/auth`, `src/lib/supabase`, and `src/proxy.ts` exist.
- shadcn/ui, Zod, React Hook Form, dnd-kit, Recharts, and Lucide are **not installed**. Do not import or configure them until they are added for a real feature.
- No database schema/migrations, team/project/task features, or `supabase/` directory yet.
- No test runner, CI, Prettier, or PostCSS config exists. Do not invent test/format commands or add tooling just to fill gaps.

## Authentication

- Routes: `/login`, `/register`, `/forgot-password` (placeholder), `/auth/callback`, and protected `/dashboard`. `/` redirects to `/dashboard`.
- `src/proxy.ts` refreshes Supabase cookies and redirects unauthenticated `/dashboard*` requests to `/login?next=...`.
- `requireUser()` in `src/features/auth/server.ts` is the authoritative server guard. Call it inside a `<Suspense>` boundary on every protected page because `cacheComponents` is enabled; `/dashboard` is intentionally partial-prerendered (static shell + dynamic auth hole).
- Use `getClaims()` for server-side identity checks, never trust `getSession()` on the server.
- Browser auth lives in `AuthProvider`/`useAuth` (`signIn`, `signUp`, `signOut`). Forms call the context, not Supabase directly.
- Supabase env vars are `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Public env values are inlined at build time, so restart/rebuild after changing them.
- Email confirmation redirect URL must be allowlisted in Supabase: `http://localhost:3000/auth/callback` for local development.

## Commands

Use npm (`package-lock.json` is the only lockfile).

- `npm run dev` — start the Turbopack dev server.
- `npm run lint` — run ESLint (flat config) across the repo.
- `npx tsc --noEmit` — typecheck; there is no `typecheck` script. If errors point into `.next/types` (missing route modules/types), run `npx next typegen` first, then retry.
- `npm run build` — production build; also runs TypeScript validation and regenerates `.next/types`.
- No test command exists (testing is a later phase).

## Toolchain quirks

- Tailwind v4 is wired through the `@tailwindcss/turbopack` loader in `next.config.ts`. There is deliberately no `postcss.config.*` or `tailwind.config.*`; `globals.css` is just `@import "tailwindcss";`. Do not switch this to the Tailwind v3/PostCSS setup described in generic docs.
- `cacheComponents` and `partialPrefetching` are enabled in `next.config.ts`. New data-fetching/caching code must follow the Cache Components model (e.g. Suspense boundaries, `use cache`). Read `node_modules/next/dist/docs/01-app/01-getting-started/08-caching.md` before adding data fetching.
- Typed route props such as `LayoutProps<"/">` and `PageProps<...>` are generated into `.next/types`; use them instead of hand-writing duplicates.
- `next dev` rewrites the two managed blocks at the top of this file. Keep the markers and their content, and commit them with related work.
- `@/*` maps to `src/*` (`tsconfig.json`).

## Target architecture

Create these directories only as features need them:

- `src/app` — routes, layouts, route handlers.
- `src/features/<domain>` — domain-specific UI, hooks, and logic (`auth`, `teams`, `projects`, `tasks`, `comments`).
- `src/components` — shared UI, layout, and primitives.
- `src/lib` — services and clients, including the existing `src/lib/supabase` helpers.
- `src/types` — shared domain and generated database types.

Prefer Server Components; add `"use client"` only for browser interactivity or client state. Keep database access out of presentation components.

## Supabase rules

- Use `@supabase/ssr` with the cookie-based server/client split; never trust client-provided user IDs.
- Enable RLS on every exposed table and enforce authorization in the database. Never disable RLS to make an operation work.
- Track schema changes in `supabase/migrations`; add `created_at`/`updated_at`, UUID keys, foreign keys, and indexes as appropriate.
- Keep the service-role key server-only; expose only the publishable key to the browser. Never commit `.env`, `.env.local`, or other secrets.
- Keep storage buckets private and store file paths/metadata in PostgreSQL, not file bytes in columns.

## Database schema workflow

- `supabase/migrations/` is the source of truth for the hosted database. The baseline `20261203060526_init.sql` already matches the hosted project and was recorded with `supabase migration repair --status applied`; do **not** re-run or edit it.
- Never change the hosted schema in the Supabase dashboard without adding an equivalent migration.
- `src/types/database.ts` is generated from the linked project. Never hand-edit it; regenerate with `npm run db:types`.
- For a schema change: `npx supabase migration new <name>`, write the SQL, `npm run db:push`, then `npm run db:types`. Commit the migration and the regenerated types together.
- Read the migration before writing queries or `.rpc()` calls. It holds the RLS policies (all `to authenticated`), triggers, helper functions, and grants that determine what the API can actually do.
- `npm run db:diff` compares local migrations with the hosted database (requires Docker and a linked project). It should report no changes on a clean checkout.

## Working style

- This is a learning project: briefly explain unfamiliar concepts, why they are needed, and key decisions; prefer small steps over unexplained large code dumps.
- Follow the README roadmap: foundation/auth → teams/projects/tasks → Kanban/comments/realtime → attachments/analytics/notifications/testing/deploy.
- Don't rewrite unrelated code or add dependencies/abstractions without a concrete need.
- Before calling work done: run lint, typecheck, and build; verify auth/RLS and responsive behavior when the change touches them.
