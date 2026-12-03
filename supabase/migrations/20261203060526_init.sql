-- =====================================================================
-- TeamFlow: initial schema for Supabase (Postgres 15+)
-- Run in the Supabase SQL editor, or save as
-- supabase/migrations/<timestamp>_init.sql and run `supabase db push`.
-- Covers SRS sections 3 and 5: tables, integrity rules, triggers,
-- helper functions, RPCs, Row Level Security, contribution view.
-- =====================================================================

-- ---------- 1. Enums -------------------------------------------------
create type public.team_role     as enum ('owner', 'member');
create type public.task_status   as enum ('todo', 'in_progress', 'done');
create type public.task_priority as enum ('low', 'medium', 'high');

-- ---------- 2. Tables ------------------------------------------------

-- One profile per auth user (created by trigger below, FR-04)
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text not null,
  avatar_url   text,
  created_at   timestamptz not null default now()
);

create table public.teams (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 80),
  owner_id    uuid not null references public.profiles (id),
  invite_code text not null unique
              default substr(replace(gen_random_uuid()::text, '-', ''), 1, 12),
  created_at  timestamptz not null default now()
);

-- Role lives here, per team (never on the profile)
create table public.team_members (
  team_id   uuid not null references public.teams (id) on delete cascade,
  user_id   uuid not null references public.profiles (id) on delete cascade,
  role      public.team_role not null default 'member',
  joined_at timestamptz not null default now(),
  primary key (team_id, user_id)
);

create table public.projects (
  id          uuid primary key default gen_random_uuid(),
  team_id     uuid not null references public.teams (id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 120),
  description text,
  created_by  uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (id, team_id)            -- lets tasks prove project and team match
);

create table public.milestones (
  id         uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  title      text not null check (char_length(title) between 1 and 120),
  due_date   date not null,
  created_at timestamptz not null default now(),
  unique (id, project_id)         -- lets tasks prove milestone and project match
);

create table public.tasks (
  id           uuid primary key default gen_random_uuid(),
  team_id      uuid not null,     -- copied from the project; keeps RLS simple
  project_id   uuid not null,
  milestone_id uuid,
  title        text not null check (char_length(title) between 1 and 200),
  description  text,
  status       public.task_status   not null default 'todo',
  priority     public.task_priority not null default 'medium',
  assignee_id  uuid,
  created_by   uuid references public.profiles (id) on delete set null default auth.uid(),
  due_date     date,
  completed_at timestamptz,       -- set by trigger when status becomes done
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),

  -- task's team must be its project's team
  foreign key (project_id, team_id)
    references public.projects (id, team_id) on delete cascade,
  -- optional milestone must belong to the same project
  foreign key (milestone_id, project_id)
    references public.milestones (id, project_id) on delete set null (milestone_id),
  -- optional assignee must be a member of the same team (FR-19)
  foreign key (team_id, assignee_id)
    references public.team_members (team_id, user_id) on delete set null (assignee_id)
);

create table public.comments (
  id         uuid primary key default gen_random_uuid(),
  task_id    uuid not null references public.tasks (id) on delete cascade,
  user_id    uuid not null references public.profiles (id) on delete cascade default auth.uid(),
  body       text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- 3. Indexes (foreign keys are not indexed automatically) --
create index team_members_user_idx   on public.team_members (user_id);
create index projects_team_idx       on public.projects (team_id);
create index milestones_project_idx  on public.milestones (project_id);
create index tasks_team_idx          on public.tasks (team_id);
create index tasks_project_status_idx on public.tasks (project_id, status);
create index tasks_assignee_idx      on public.tasks (assignee_id);
create index tasks_milestone_idx     on public.tasks (milestone_id);
create index comments_task_idx       on public.comments (task_id, created_at);

-- ---------- 4. Helper functions used by RLS --------------------------
-- security definer so a policy on team_members can call them without
-- triggering that same policy again (infinite recursion).
create function public.is_team_member(_team_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.team_members
    where team_id = _team_id and user_id = (select auth.uid())
  );
$$;

create function public.is_team_owner(_team_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.team_members
    where team_id = _team_id and user_id = (select auth.uid()) and role = 'owner'
  );
$$;

-- true when the current user and _user_id share at least one team
create function public.shares_team_with(_user_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.team_members a
    join public.team_members b on b.team_id = a.team_id
    where a.user_id = (select auth.uid()) and b.user_id = _user_id
  );
$$;

-- ---------- 5. Triggers ----------------------------------------------

-- 5a. Create a profile when a user signs up (FR-04)
create function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''),
             split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 5b. The creator of a team becomes its Owner (FR-05)
create function public.add_owner_as_member()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.team_members (team_id, user_id, role)
  values (new.id, new.owner_id, 'owner');
  return new;
end;
$$;

create trigger on_team_created
  after insert on public.teams
  for each row execute function public.add_owner_as_member();

-- 5c. updated_at maintenance
create function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger projects_updated_at before update on public.projects
  for each row execute function public.set_updated_at();
create trigger tasks_updated_at before update on public.tasks
  for each row execute function public.set_updated_at();
create trigger comments_updated_at before update on public.comments
  for each row execute function public.set_updated_at();

-- 5d. completed_at follows status (feeds contribution view, FR-27/28)
create function public.set_task_completed_at()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'done' then
    if tg_op = 'INSERT' then
      new.completed_at = now();
    elsif old.status is distinct from 'done' then
      new.completed_at = now();
    end if;
  else
    new.completed_at = null;
  end if;
  return new;
end;
$$;

create trigger tasks_completed_at
  before insert or update of status on public.tasks
  for each row execute function public.set_task_completed_at();

-- ---------- 6. RPC functions (called from Next.js with supabase.rpc) --

-- Join a team with an invite code (FR-06). Needed because a non-member
-- cannot read the teams table to look the code up.
create function public.join_team(_code text)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  _team_id uuid;
begin
  if (select auth.uid()) is null then
    raise exception 'not authenticated';
  end if;

  select id into _team_id from public.teams where invite_code = _code;
  if _team_id is null then
    raise exception 'invalid invite code';
  end if;

  insert into public.team_members (team_id, user_id, role)
  values (_team_id, (select auth.uid()), 'member')
  on conflict (team_id, user_id) do nothing;

  return _team_id;
end;
$$;

-- Owner generates a new invite code; the old link stops working (FR-07)
create function public.reset_invite_code(_team_id uuid)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  _code text := substr(replace(gen_random_uuid()::text, '-', ''), 1, 12);
begin
  if not public.is_team_owner(_team_id) then
    raise exception 'only the owner can reset the invite code';
  end if;
  update public.teams set invite_code = _code where id = _team_id;
  return _code;
end;
$$;

-- Owner hands the team to another member (FR-08, FR-09)
create function public.transfer_ownership(_team_id uuid, _new_owner uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_team_owner(_team_id) then
    raise exception 'only the owner can transfer ownership';
  end if;
  if not exists (
    select 1 from public.team_members
    where team_id = _team_id and user_id = _new_owner
  ) then
    raise exception 'new owner must be a member of the team';
  end if;

  update public.team_members set role = 'member'
    where team_id = _team_id and user_id = (select auth.uid());
  update public.team_members set role = 'owner'
    where team_id = _team_id and user_id = _new_owner;
  update public.teams set owner_id = _new_owner where id = _team_id;
end;
$$;

-- Only logged-in users may call the RPCs
revoke execute on function public.join_team(text)                  from public, anon;
revoke execute on function public.reset_invite_code(uuid)          from public, anon;
revoke execute on function public.transfer_ownership(uuid, uuid)   from public, anon;
grant  execute on function public.join_team(text)                  to authenticated;
grant  execute on function public.reset_invite_code(uuid)          to authenticated;
grant  execute on function public.transfer_ownership(uuid, uuid)   to authenticated;

-- ---------- 7. Row Level Security ------------------------------------
alter table public.profiles     enable row level security;
alter table public.teams        enable row level security;
alter table public.team_members enable row level security;
alter table public.projects     enable row level security;
alter table public.milestones   enable row level security;
alter table public.tasks        enable row level security;
alter table public.comments     enable row level security;

-- profiles: see yourself and people you share a team with; edit only yourself
create policy "profiles_select" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or public.shares_team_with(id));
create policy "profiles_update_own" on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- teams: members read (owner_id check lets INSERT ... RETURNING work);
-- anyone logged in can create a team they own; only the owner edits or deletes
create policy "teams_select" on public.teams for select to authenticated
  using (owner_id = (select auth.uid()) or public.is_team_member(id));
create policy "teams_insert" on public.teams for insert to authenticated
  with check (owner_id = (select auth.uid()));
create policy "teams_update" on public.teams for update to authenticated
  using (public.is_team_owner(id))
  with check (public.is_team_owner(id));
create policy "teams_delete" on public.teams for delete to authenticated
  using (public.is_team_owner(id));

-- team_members: members read their team's rows. No INSERT or UPDATE policy:
-- rows are created by join_team() and the owner trigger, roles change only
-- through transfer_ownership(). Owner removes members; a member can leave.
-- An owner row can never be deleted from the client.
create policy "team_members_select" on public.team_members for select to authenticated
  using (public.is_team_member(team_id));
create policy "team_members_delete" on public.team_members for delete to authenticated
  using (
    role = 'member'
    and (public.is_team_owner(team_id) or user_id = (select auth.uid()))
  );

-- projects: members read, owner writes
create policy "projects_select" on public.projects for select to authenticated
  using (public.is_team_member(team_id));
create policy "projects_insert" on public.projects for insert to authenticated
  with check (public.is_team_owner(team_id));
create policy "projects_update" on public.projects for update to authenticated
  using (public.is_team_owner(team_id))
  with check (public.is_team_owner(team_id));
create policy "projects_delete" on public.projects for delete to authenticated
  using (public.is_team_owner(team_id));

-- milestones: same rules, resolved through the project's team
create policy "milestones_select" on public.milestones for select to authenticated
  using (exists (
    select 1 from public.projects p
    where p.id = milestones.project_id and public.is_team_member(p.team_id)));
create policy "milestones_insert" on public.milestones for insert to authenticated
  with check (exists (
    select 1 from public.projects p
    where p.id = milestones.project_id and public.is_team_owner(p.team_id)));
create policy "milestones_update" on public.milestones for update to authenticated
  using (exists (
    select 1 from public.projects p
    where p.id = milestones.project_id and public.is_team_owner(p.team_id)))
  with check (exists (
    select 1 from public.projects p
    where p.id = milestones.project_id and public.is_team_owner(p.team_id)));
create policy "milestones_delete" on public.milestones for delete to authenticated
  using (exists (
    select 1 from public.projects p
    where p.id = milestones.project_id and public.is_team_owner(p.team_id)));

-- tasks: members read, create, edit; creator or owner deletes
create policy "tasks_select" on public.tasks for select to authenticated
  using (public.is_team_member(team_id));
create policy "tasks_insert" on public.tasks for insert to authenticated
  with check (
    public.is_team_member(team_id)
    and created_by = (select auth.uid())
  );
create policy "tasks_update" on public.tasks for update to authenticated
  using (public.is_team_member(team_id))
  with check (public.is_team_member(team_id));
create policy "tasks_delete" on public.tasks for delete to authenticated
  using (
    public.is_team_owner(team_id)
    or created_by = (select auth.uid())
  );

-- comments: members of the task's team read and add; authors edit or delete
create policy "comments_select" on public.comments for select to authenticated
  using (exists (
    select 1 from public.tasks t
    where t.id = comments.task_id and public.is_team_member(t.team_id)));
create policy "comments_insert" on public.comments for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.tasks t
      where t.id = comments.task_id and public.is_team_member(t.team_id))
  );
create policy "comments_update_own" on public.comments for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy "comments_delete_own" on public.comments for delete to authenticated
  using (user_id = (select auth.uid()));

-- ---------- 8. Contribution view (FR-27, FR-28) -----------------------
-- security_invoker makes the view obey the caller's RLS on tasks
create view public.project_contribution
with (security_invoker = true) as
select
  t.project_id,
  t.assignee_id as user_id,
  count(*) filter (where t.status = 'done') as done_count,
  count(*)                                  as total_count
from public.tasks t
where t.assignee_id is not null
group by t.project_id, t.assignee_id;

-- ---------- 9. Phase 2 (leave commented until needed) -----------------
-- Realtime board updates (FR-30):
-- alter publication supabase_realtime add table public.tasks;
-- Card ordering within a column (FR-22):
-- alter table public.tasks add column position double precision not null default 0;
