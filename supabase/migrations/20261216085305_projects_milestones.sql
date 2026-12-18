-- =====================================================================
-- Projects and milestones (SRS 3.3, FR-11, FR-12)
-- =====================================================================

-- ---------- 1. Tables -------------------------------------------------

create table if not exists public.projects (
  id          uuid primary key default gen_random_uuid(),
  team_id     uuid not null references public.teams (id) on delete cascade,
  name        text not null,
  description text,
  created_by  uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint projects_id_team_id_key unique (id, team_id)
);

create table if not exists public.milestones (
  id         uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  title      text not null,
  due_date   date not null,
  created_at timestamptz not null default now(),
  constraint milestones_id_project_id_key unique (id, project_id)
);

-- The hosted tables were created with 1-120 checks in the baseline.
-- Align both with the 1-80 rule.
alter table public.projects
  drop constraint if exists projects_name_check;
alter table public.projects
  add constraint projects_name_check
  check (char_length(name) between 1 and 80);

alter table public.milestones
  drop constraint if exists milestones_title_check;
alter table public.milestones
  add constraint milestones_title_check
  check (char_length(title) between 1 and 80);

-- ---------- 2. Indexes ------------------------------------------------

create index if not exists projects_team_idx
  on public.projects (team_id);

create index if not exists milestones_project_idx
  on public.milestones (project_id);

-- ---------- 3. Prevent moving a project between teams -----------------

create or replace function public.prevent_project_team_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.team_id is distinct from old.team_id then
    raise exception 'projects.team_id cannot be changed after creation'
      using errcode = '22023';
  end if;

  return new;
end;
$$;

drop trigger if exists projects_prevent_team_change on public.projects;

create trigger projects_prevent_team_change
  before update of team_id on public.projects
  for each row execute function public.prevent_project_team_change();

-- ---------- 4. Security definer helpers for milestones ---------------
-- Milestone policies resolve ownership through the project's team.
-- security definer avoids the policies depending on projects RLS and
-- keeps the check to one lookup.

create or replace function public.is_project_member(_project_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.projects p
    where p.id = _project_id
      and public.is_team_member(p.team_id)
  );
$$;

create or replace function public.is_project_owner(_project_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.projects p
    where p.id = _project_id
      and public.is_team_owner(p.team_id)
  );
$$;

revoke execute on function public.is_project_member(uuid) from public, anon;
revoke execute on function public.is_project_owner(uuid) from public, anon;
grant execute on function public.is_project_member(uuid) to authenticated;
grant execute on function public.is_project_owner(uuid) to authenticated;

-- ---------- 5. Row Level Security -------------------------------------

alter table public.projects   enable row level security;
alter table public.milestones enable row level security;

drop policy if exists "projects_select" on public.projects;
drop policy if exists "projects_insert" on public.projects;
drop policy if exists "projects_update" on public.projects;
drop policy if exists "projects_delete" on public.projects;

create policy "projects_select"
  on public.projects
  for select
  to authenticated
  using (public.is_team_member(team_id));

create policy "projects_insert"
  on public.projects
  for insert
  to authenticated
  with check (public.is_team_owner(team_id));

create policy "projects_update"
  on public.projects
  for update
  to authenticated
  using (public.is_team_owner(team_id))
  with check (public.is_team_owner(team_id));

create policy "projects_delete"
  on public.projects
  for delete
  to authenticated
  using (public.is_team_owner(team_id));

drop policy if exists "milestones_select" on public.milestones;
drop policy if exists "milestones_insert" on public.milestones;
drop policy if exists "milestones_update" on public.milestones;
drop policy if exists "milestones_delete" on public.milestones;

create policy "milestones_select"
  on public.milestones
  for select
  to authenticated
  using (public.is_project_member(project_id));

create policy "milestones_insert"
  on public.milestones
  for insert
  to authenticated
  with check (public.is_project_owner(project_id));

create policy "milestones_update"
  on public.milestones
  for update
  to authenticated
  using (public.is_project_owner(project_id))
  with check (public.is_project_owner(project_id));

create policy "milestones_delete"
  on public.milestones
  for delete
  to authenticated
  using (public.is_project_owner(project_id));

-- ---------- 6. Grants -------------------------------------------------

grant select, insert, update, delete on public.projects   to authenticated;
grant select, insert, update, delete on public.milestones to authenticated;

revoke all on public.projects   from anon;
revoke all on public.milestones from anon;
