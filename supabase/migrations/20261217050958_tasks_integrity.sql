-- =====================================================================
-- Tasks: columns, constraints, triggers, RLS, indexes, progress view
-- =====================================================================
-- The baseline already creates `tasks` and the two enum types. This
-- migration is written to be safe on the existing hosted schema while
-- still defining the full table for a fresh project.
--
-- Composite FKs from the baseline are intentionally kept alongside the
-- requested simple FKs. They enforce:
--   * project_id and team_id belong together
--   * milestone_id belongs to project_id
--   * assignee_id is a member of team_id
-- and they also clear milestone_id/assignee_id when the referenced
-- milestone/membership is deleted.
-- =====================================================================

-- ---------- 1. Enum types -------------------------------------------

do $$
begin
  if not exists (
    select 1
    from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where t.typname = 'task_status'
      and n.nspname = 'public'
  ) then
    execute 'create type public.task_status as enum (''todo'', ''in_progress'', ''done'')';
  end if;

  if not exists (
    select 1
    from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where t.typname = 'task_priority'
      and n.nspname = 'public'
  ) then
    execute 'create type public.task_priority as enum (''low'', ''medium'', ''high'')';
  end if;
end;
$$;

-- ---------- 2. Table ------------------------------------------------

create table if not exists public.tasks (
  id           uuid primary key default gen_random_uuid(),
  team_id      uuid not null references public.teams (id) on delete cascade,
  project_id   uuid not null references public.projects (id) on delete cascade,
  milestone_id uuid references public.milestones (id) on delete set null,
  title        text not null,
  description  text,
  status       public.task_status not null default 'todo',
  priority     public.task_priority not null default 'medium',
  assignee_id  uuid references public.profiles (id) on delete set null,
  created_by   uuid references public.profiles (id) on delete set null default auth.uid(),
  due_date     date,
  completed_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),

  constraint tasks_title_check
    check (char_length(title) between 1 and 120),

  constraint tasks_status_check
    check (status in ('todo', 'in_progress', 'done')),

  constraint tasks_priority_check
    check (priority in ('low', 'medium', 'high')),

  -- Composite integrity constraints retained from the baseline.
  constraint tasks_project_id_team_id_fkey
    foreign key (project_id, team_id)
    references public.projects (id, team_id)
    on delete cascade,

  constraint tasks_milestone_id_project_id_fkey
    foreign key (milestone_id, project_id)
    references public.milestones (id, project_id)
    on delete set null (milestone_id),

  constraint tasks_team_id_assignee_id_fkey
    foreign key (team_id, assignee_id)
    references public.team_members (team_id, user_id)
    on delete set null (assignee_id)
);

-- Ensure defaults and nullability on an existing table.
alter table public.tasks
  alter column status set default 'todo',
  alter column priority set default 'medium',
  alter column created_at set default now(),
  alter column updated_at set default now(),
  alter column created_by set default auth.uid();

alter table public.tasks
  alter column id set not null,
  alter column team_id set not null,
  alter column project_id set not null,
  alter column title set not null,
  alter column status set not null,
  alter column priority set not null,
  alter column created_at set not null,
  alter column updated_at set not null;

-- ---------- 3. Check constraints ------------------------------------

do $$
begin
  if exists (
    select 1
    from public.tasks
    where char_length(title) not between 1 and 120
  ) then
    raise exception
      'Cannot enforce tasks_title_check: existing task titles are outside 1-120 characters';
  end if;
end;
$$;

alter table public.tasks
  drop constraint if exists tasks_title_check;

alter table public.tasks
  add constraint tasks_title_check
  check (char_length(title) between 1 and 120);

alter table public.tasks
  drop constraint if exists tasks_status_check;

alter table public.tasks
  add constraint tasks_status_check
  check (status in ('todo', 'in_progress', 'done'));

alter table public.tasks
  drop constraint if exists tasks_priority_check;

alter table public.tasks
  add constraint tasks_priority_check
  check (priority in ('low', 'medium', 'high'));

-- ---------- 4. Foreign keys -----------------------------------------
-- The requested simple foreign keys. The composite constraints above
-- remain in place as additional cross-table integrity checks.

alter table public.tasks
  drop constraint if exists tasks_team_id_fkey,
  drop constraint if exists tasks_project_id_fkey,
  drop constraint if exists tasks_milestone_id_fkey,
  drop constraint if exists tasks_assignee_id_fkey,
  drop constraint if exists tasks_created_by_fkey;

alter table public.tasks
  add constraint tasks_team_id_fkey
    foreign key (team_id) references public.teams (id)
    on delete cascade,

  add constraint tasks_project_id_fkey
    foreign key (project_id) references public.projects (id)
    on delete cascade,

  add constraint tasks_milestone_id_fkey
    foreign key (milestone_id) references public.milestones (id)
    on delete set null,

  add constraint tasks_assignee_id_fkey
    foreign key (assignee_id) references public.profiles (id)
    on delete set null,

  add constraint tasks_created_by_fkey
    foreign key (created_by) references public.profiles (id)
    on delete set null;

-- ---------- 5. Validation helper ------------------------------------
-- Used by both write triggers. Runs as the caller, so RLS on milestones
-- and team_members still applies.

create or replace function public.validate_task_relations(
  _project_id uuid,
  _team_id uuid,
  _milestone_id uuid,
  _assignee_id uuid
)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if _milestone_id is not null and not exists (
    select 1
    from public.milestones m
    where m.id = _milestone_id
      and m.project_id = _project_id
  ) then
    raise exception
      'Milestone % does not belong to project %',
      _milestone_id,
      _project_id
      using errcode = '23514';
  end if;

  if _assignee_id is not null and not exists (
    select 1
    from public.team_members tm
    where tm.team_id = _team_id
      and tm.user_id = _assignee_id
  ) then
    raise exception
      'Assignee % is not a member of team %',
      _assignee_id,
      _team_id
      using errcode = '23514';
  end if;
end;
$$;

-- ---------- 6. BEFORE INSERT trigger --------------------------------

create or replace function public.tasks_before_insert()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  _project_team_id uuid;
begin
  select p.team_id
    into _project_team_id
  from public.projects p
  where p.id = new.project_id;

  if _project_team_id is null then
    raise exception
      'Project % does not exist',
      new.project_id
      using errcode = '23503';
  end if;

  new.team_id := _project_team_id;
  new.created_by := auth.uid();

  perform public.validate_task_relations(
    new.project_id,
    new.team_id,
    new.milestone_id,
    new.assignee_id
  );

  if new.status = 'done' then
    new.completed_at := now();
  else
    new.completed_at := null;
  end if;

  return new;
end;
$$;

drop trigger if exists tasks_before_insert on public.tasks;

create trigger tasks_before_insert
  before insert on public.tasks
  for each row execute function public.tasks_before_insert();

-- ---------- 7. BEFORE UPDATE trigger --------------------------------

create or replace function public.tasks_before_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.team_id is distinct from old.team_id then
    raise exception 'tasks.team_id cannot be changed after creation'
      using errcode = '22023';
  end if;

  if new.project_id is distinct from old.project_id then
    raise exception 'tasks.project_id cannot be changed after creation'
      using errcode = '22023';
  end if;

  if new.created_by is distinct from old.created_by then
    raise exception 'tasks.created_by cannot be changed after creation'
      using errcode = '22023';
  end if;

  perform public.validate_task_relations(
    new.project_id,
    new.team_id,
    new.milestone_id,
    new.assignee_id
  );

  if new.status = 'done' then
    if old.status is distinct from 'done' then
      new.completed_at := now();
    else
      -- Preserve the original completion time on done -> done updates.
      new.completed_at := old.completed_at;
    end if;
  else
    new.completed_at := null;
  end if;

  return new;
end;
$$;

drop trigger if exists tasks_completed_at on public.tasks;
drop function if exists public.set_task_completed_at();

drop trigger if exists tasks_before_update on public.tasks;

create trigger tasks_before_update
  before update on public.tasks
  for each row execute function public.tasks_before_update();

-- Keep updated_at maintenance from the baseline.
drop trigger if exists tasks_updated_at on public.tasks;

create trigger tasks_updated_at
  before update on public.tasks
  for each row execute function public.set_updated_at();

-- ---------- 8. Row Level Security -----------------------------------

alter table public.tasks enable row level security;

drop policy if exists "tasks_select" on public.tasks;
drop policy if exists "tasks_insert" on public.tasks;
drop policy if exists "tasks_update" on public.tasks;
drop policy if exists "tasks_delete" on public.tasks;

create policy "tasks_select"
  on public.tasks
  for select
  to authenticated
  using (public.is_team_member(team_id));

create policy "tasks_insert"
  on public.tasks
  for insert
  to authenticated
  with check (public.is_team_member(team_id));

create policy "tasks_update"
  on public.tasks
  for update
  to authenticated
  using (public.is_team_member(team_id))
  with check (public.is_team_member(team_id));

create policy "tasks_delete"
  on public.tasks
  for delete
  to authenticated
  using (
    created_by = (select auth.uid())
    or public.is_team_owner(team_id)
  );

-- ---------- 9. Grants -----------------------------------------------

grant select, insert, update, delete on public.tasks to authenticated;
revoke all on public.tasks from anon;

-- ---------- 10. Indexes ---------------------------------------------

create index if not exists tasks_project_idx
  on public.tasks (project_id);

create index if not exists tasks_milestone_idx
  on public.tasks (milestone_id);

create index if not exists tasks_team_idx
  on public.tasks (team_id);

create index if not exists tasks_assignee_idx
  on public.tasks (assignee_id);

-- ---------- 11. Milestone progress view -----------------------------

create or replace view public.milestone_progress
with (security_invoker = true) as
select
  m.id as milestone_id,
  count(t.id)::integer as total,
  count(t.id) filter (where t.status = 'done')::integer as done
from public.milestones m
left join public.tasks t
  on t.milestone_id = m.id
group by m.id;

grant select on public.milestone_progress to authenticated;
revoke all on public.milestone_progress from anon;
