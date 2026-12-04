-- =====================================================================
-- Data API privileges for the public schema
-- =====================================================================
-- RLS decides which rows a request may touch, but Postgres checks table
-- privileges first. These tables were created without the implicit grants
-- Supabase normally applies, so every API query failed with 42501
-- "permission denied for table ..." before any policy was evaluated.
-- Declaring the grants explicitly keeps the API working even when a
-- project does not auto-expose new tables.
--
-- Every policy in the baseline migration targets `authenticated` only, so
-- `anon` intentionally gets no table privileges: anonymous clients cannot
-- reach any team data.

grant usage on schema public to authenticated, service_role;

-- profiles: read teammates, edit yourself. No client INSERT policy exists
-- (the signup trigger creates rows), so no INSERT grant is needed.
grant select, update on public.profiles to authenticated;

-- teams: members read, the owner writes; any signed-in user may create one.
grant select, insert, update, delete on public.teams to authenticated;

-- team_members: rows are created by join_team()/the owner trigger. Clients
-- may only select and leave (or be removed).
grant select, delete on public.team_members to authenticated;

-- projects, milestones, tasks, comments: members read, policies decide writes.
grant select, insert, update, delete on public.projects to authenticated;
grant select, insert, update, delete on public.milestones to authenticated;
grant select, insert, update, delete on public.tasks to authenticated;
grant select, insert, update, delete on public.comments to authenticated;

-- security_invoker view: callers need SELECT on the view itself as well as
-- on the underlying tables they can already read.
grant select on public.project_contribution to authenticated;

-- service_role bypasses RLS by design and is used by trusted server code.
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

-- Future migrations should not have to remember this list.
alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated, service_role;
alter default privileges in schema public
  grant usage, select on sequences to authenticated, service_role;
