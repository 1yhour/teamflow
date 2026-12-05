-- =====================================================================
-- FR-08: team member management
-- The app changes roles and removes rows through the Data API, but the
-- rules below are enforced by Postgres so they also hold for direct API
-- calls:
--   * role can only be 'owner' or 'member'
--   * a team must always keep at least one owner
--   * membership identity (team_id/user_id) is immutable
-- =====================================================================

-- ---------- 1. Allowed roles -----------------------------------------
do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.team_members'::regclass
      and conname = 'team_members_role_check'
  ) then
    alter table public.team_members
      add constraint team_members_role_check
      check (role in ('owner', 'member'));
  end if;
end
$$;

-- ---------- 2. Membership identity is immutable ----------------------
create or replace function public.prevent_team_member_identity_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.team_id is distinct from old.team_id
    or new.user_id is distinct from old.user_id
  then
    raise exception 'team membership identity cannot be changed'
      using errcode = 'P0001';
  end if;

  return new;
end;
$$;

drop trigger if exists team_members_identity_immutable on public.team_members;

create trigger team_members_identity_immutable
  before update on public.team_members
  for each row execute function public.prevent_team_member_identity_change();

-- ---------- 3. A team must keep at least one owner -------------------
-- This is a deferred constraint trigger so an ownership transfer can
-- promote the new owner first and demote the old owner afterwards in the
-- same transaction. The final state is what must contain an owner.
create or replace function public.ensure_team_has_owner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  _team_id uuid;
begin
  if tg_op = 'DELETE' then
    _team_id := old.team_id;
  else
    _team_id := new.team_id;
  end if;

  -- Deleting a team cascades into team_members. At commit time the team
  -- row is already gone, so there is nothing left to validate.
  if not exists (
    select 1 from public.teams where id = _team_id
  ) then
    return null;
  end if;

  if not exists (
    select 1
    from public.team_members
    where team_id = _team_id and role = 'owner'
  ) then
    raise exception 'A team must have at least one owner'
      using errcode = 'P0001';
  end if;

  return null;
end;
$$;

drop trigger if exists team_members_require_owner on public.team_members;

create constraint trigger team_members_require_owner
  after insert or update or delete on public.team_members
  deferrable initially deferred
  for each row execute function public.ensure_team_has_owner();

-- ---------- 4. Keep teams.owner_id pointing at a real owner ----------
-- owner_id is the primary owner used by the invite-link query. If the
-- primary owner is demoted or removed, point it at another owner.
create or replace function public.sync_team_owner_id()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  _new_owner_id uuid;
begin
  if tg_op = 'DELETE' then
    if old.role <> 'owner' then
      return null;
    end if;
  elsif old.role <> 'owner' or new.role = 'owner' then
    return null;
  end if;

  select tm.user_id
    into _new_owner_id
  from public.team_members tm
  where tm.team_id = old.team_id
    and tm.role = 'owner'
    and tm.user_id <> old.user_id
  order by tm.joined_at asc, tm.user_id asc
  limit 1;

  if _new_owner_id is not null then
    update public.teams
    set owner_id = _new_owner_id
    where id = old.team_id
      and owner_id = old.user_id;
  end if;

  return null;
end;
$$;

drop trigger if exists team_members_sync_owner on public.team_members;

create trigger team_members_sync_owner
  after update or delete on public.team_members
  for each row execute function public.sync_team_owner_id();

-- ---------- 5. RLS and grants ----------------------------------------
alter table public.team_members enable row level security;

-- Baseline policy name; replaced by the explicit policies below.
drop policy if exists "team_members_delete" on public.team_members;

drop policy if exists "team_members_update_owner" on public.team_members;
create policy "team_members_update_owner"
  on public.team_members
  for update
  to authenticated
  using (public.is_team_owner(team_id))
  -- An owner may demote themselves when another owner remains. The
  -- deferred trigger above makes that final-state check authoritative.
  with check (public.is_team_member(team_id));

drop policy if exists "team_members_delete_owner" on public.team_members;
create policy "team_members_delete_owner"
  on public.team_members
  for delete
  to authenticated
  using (public.is_team_owner(team_id));

drop policy if exists "team_members_delete_own" on public.team_members;
create policy "team_members_delete_own"
  on public.team_members
  for delete
  to authenticated
  using (user_id = (select auth.uid()));

grant select, update, delete on public.team_members to authenticated;
revoke insert on public.team_members from authenticated;
