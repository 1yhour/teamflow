# CI/CD Configuration

This project uses GitHub Actions for continuous integration and deployment.

## Workflows

### `.github/workflows/ci.yml`

Runs on every push and pull request to `main` and `develop` branches. Contains the following jobs:

| Job | Purpose |
|---|---|
| `lint` | Runs `eslint` to check for code style issues |
| `typecheck` | Runs `npx tsc --noEmit` to verify TypeScript types |
| `test` | Runs `npm run test:unit` to execute unit tests |
| `build` | Runs `npm run build` to build the Next.js app |
| `database` | Runs `supabase start` + `supabase db reset` to verify migrations apply from zero |

**Concurrency**: Group `teamflow-ci` with `cancel-in-progress: true` — only one CI run per branch at a time.

**Cache**: `actions/setup-node@v4` with `cache: npm` for faster installs.

**Secrets used**: None (all operations are read-only or use public env vars).

### `.github/workflows/deploy.yml`

Runs only on `push` to the `main` branch, after the CI pipeline succeeds.

| Job | Purpose |
|---|---|
| `deploy` | Runs `supabase db push --remote` to sync the local database schema with the remote Supabase project. Vercel handles the Next.js app deploy via its built-in Git integration. |

**Secrets required** (set in repository settings):
- `SUPABASE_SERVICE_ROLE_KEY` — Supabase service-role key, used server-side only. Never commit this to the repository.

## Local Development

Run the same checks locally before pushing:

```bash
# Lint
npm run lint

# Typecheck
npx tsc --noEmit

# Unit tests
npm run test:unit

# Build
npm run build

# Supabase local dev (optional)
supabase start
supabase db reset
```

## Adding New Workflows

- Keep each workflow under 15 minutes.
- Use concurrency groups to avoid unnecessary queuing.
- Pin action versions with `@v4` (or `@v3` for older actions).
- Never hardcode secrets — always use `${{ secrets.X }}`.