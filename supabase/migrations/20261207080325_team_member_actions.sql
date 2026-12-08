-- =====================================================================
-- FR-08/FR-09: team member actions enforced by Postgres
-- =====================================================================
-- The UI only decides which actions to show. These rules must also hold
-- for direct Data API calls:
--   * Only the Owner can transfer ownership or remove a member.
--   * A member can leave on their own.
--   * An owner cannot leave or be removed; ownership must be transferred.
--   * Role and membership writes happen only through SECURITY DEFINER
--     functions, and teams.owner_id cannot be patched directly.
--
-- This restores the stricter intent of the baseline migration, which the
-- management migration loosened with owner-delete policies and a direct
-- update policy.
-- =====================================================================

-- ---------- 1. Remove direct write paths ------------------------------
-- SELECT stays. INSERT was already revoked. Without UPDATE/DELETE the
-- Data API returns 42501 "permission denied", which is an explicit error
-- rather than a silent zero-row delete.
revoke update, delete on public.team_members from authenticated;

-- No team settings editor exists yet, and allowing UPDATE here would let
-- an owner PATCH owner_id (or invite_code) and bypass the RPCs below.
-- reset_invite_code() and transfer_ownership() are SECURITY DEFINER.
revoke update on public.teams from authenticated;

drop policy if exists "team_members_update_owner" on public.team_members;
drop policy if exists "team_members_delete_owner" on public.team_members;
drop policy if exists "team_members_delete_own" on public.team_members;
drop policy if exists "teams_update" on public.teams;

-- ---------- 2. Ownership transfer -------------------------------------
-- The existing function already updated both roles and owner_id, but it
-- allowed a self-transfer and relied on callers for the target check.
-- Promote the target first so a deferred last-owner check always sees a
-- valid final state.
create or replace function public.transfer_ownership(_team_id uuid, _new_owner uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  _caller uuid := (select auth.uid());
begin
  if _caller is null then
    raise exception 'not authenticated';
  end if;

  if not public.is_team_owner(_team_id) then
    raise exception 'only the owner can transfer ownership';
  end if;

  if _new_owner = _caller then
    raise exception 'choose another member as the new owner';
  end if;

  if not exists (
    select 1
    from public.team_members
    where team_id = _team_id
      and user_id = _new_owner
  ) then
    raise exception 'new owner must be a member of the team';
  end if;

  update public.team_members
  set role = 'owner'
  where team_id = _team_id
    and user_id = _new_owner;

  update public.team_members
  set role = 'member'
  where team_id = _team_id
    and user_id = _caller
    and role = 'owner';

  update public.teams
  set owner_id = _new_owner
  where id = _team_id;
end;
$$;

-- ---------- 3. Owner removes a member ---------------------------------
create or replace function public.remove_team_member(_team_id uuid, _member_id uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  _caller uuid := (select auth.uid());
begin
  if _caller is null then
    raise exception 'not authenticated';
  end if;

  if not public.is_team_owner(_team_id) then
    raise exception 'only the team owner can remove members';
  end if;

  if _member_id = _caller then
    raise exception 'owners must transfer ownership before leaving the team';
  end if;

  delete from public.team_members
  where team_id = _team_id
    and user_id = _member_id
    and role = 'member';

  if not found then
    raise exception 'only members can be removed; transfer ownership first';
  end if;
end;
$$;

-- ---------- 4. A member leaves ----------------------------------------
create or replace function public.leave_team(_team_id uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  _caller uuid := (select auth.uid());
  _role public.team_role;
begin
  if _caller is null then
    raise exception 'not authenticated';
  end if;

  select role
  into _role
  from public.team_members
  where team_id = _team_id
    and user_id = _caller;

  if _role is null then
    raise exception 'you are not a member of this team';
  end if;

  if _role = 'owner' then
    raise exception 'transfer ownership before leaving the team';
  end if;

  delete from public.team_members
  where team_id = _team_id
    and user_id = _caller
    and role = 'member';
end;
$$;

-- ---------- 5. Defence in depth for owner rows ------------------------
-- The RPCs never delete an owner row, but service_role or a future code
-- path could. Allow the cascade when the whole team is deleted: the
-- parent row is already gone when the child delete fires.
create or replace function public.prevent_owner_membership_delete()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if old.role = 'owner'
    and exists (
      select 1 from public.teams where id = old.team_id
    )
  then
    raise exception 'an owner must transfer ownership before leaving or being removed'
      using errcode = 'P0001';
  end if;

  return old;
end;
$$;

drop trigger if exists team_members_prevent_owner_delete on public.team_members;
create trigger team_members_prevent_owner_delete
  before delete on public.team_members
  for each row execute function public.prevent_owner_membership_delete();

-- ---------- 6. RPC execution grants -----------------------------------
revoke execute on function public.transfer_ownership(uuid, uuid) from public, anon;
revoke execute on function public.remove_team_member(uuid, uuid) from public, anon;
revoke execute on function public.leave_team(uuid) from public, anon;

grant execute on function public.transfer_ownership(uuid, uuid) to authenticated;
grant execute on function public.remove_team_member(uuid, uuid) to authenticated;
grant execute on function public.leave_team(uuid) to authenticated;

-- TODO(tasks): when the tasks slice ships, confirm that removing a member
-- clears their assignments. The baseline FK
-- tasks(team_id, assignee_id) references team_members(team_id, user_id)
-- already uses ON DELETE SET NULL, so no manual update should be needed.
