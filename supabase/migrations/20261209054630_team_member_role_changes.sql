-- =====================================================================
-- FR-08: change a member's role and remove members/owners
-- =====================================================================
-- The UI only decides which actions to show. These rules are enforced by
-- Postgres so they also hold for direct Data API calls:
--   * Only an Owner can change roles or remove members.
--   * Role values are limited to the public.team_role enum
--     ('owner' | 'member').
--   * The last Owner cannot be demoted or removed.
--   * An Owner cannot remove themselves; use leave_team().
--
-- Member writes still happen only through SECURITY DEFINER functions. The
-- direct UPDATE/DELETE grants on team_members remain revoked.
-- =====================================================================

-- ---------- 1. Change a member's role --------------------------------
create or replace function public.change_team_member_role(
  _team_id uuid,
  _member_id uuid,
  _role public.team_role
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  _caller uuid := (select auth.uid());
  _current_role public.team_role;
  _other_owners integer;
begin
  if _caller is null then
    raise exception 'not authenticated'
      using errcode = '28000';
  end if;

  if not public.is_team_owner(_team_id) then
    raise exception 'only the team owner can change roles'
      using errcode = '42501';
  end if;

  if _role is null then
    raise exception 'role is required'
      using errcode = '22023';
  end if;

  select role
    into _current_role
  from public.team_members
  where team_id = _team_id
    and user_id = _member_id;

  if _current_role is null then
    raise exception 'that person is not a member of this team'
      using errcode = 'P0001';
  end if;

  if _role = _current_role then
    return;
  end if;

  -- Demoting an owner is allowed only while another owner remains. The
  -- deferred team_members_require_owner trigger is the final guard; this
  -- pre-check gives the caller a clear message.
  if _current_role = 'owner' and _role = 'member' then
    select count(*)
      into _other_owners
    from public.team_members
    where team_id = _team_id
      and role = 'owner'
      and user_id <> _member_id;

    if _other_owners = 0 then
      raise exception 'the last owner cannot be demoted'
        using errcode = 'P0001';
    end if;
  end if;

  update public.team_members
  set role = _role
  where team_id = _team_id
    and user_id = _member_id;
end;
$$;

revoke execute on function public.change_team_member_role(
  uuid,
  uuid,
  public.team_role
) from public, anon;

grant execute on function public.change_team_member_role(
  uuid,
  uuid,
  public.team_role
) to authenticated;

-- ---------- 2. Remove a member or a non-last owner --------------------
create or replace function public.remove_team_member(
  _team_id uuid,
  _member_id uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  _caller uuid := (select auth.uid());
  _target_role public.team_role;
  _other_owners integer;
begin
  if _caller is null then
    raise exception 'not authenticated'
      using errcode = '28000';
  end if;

  if not public.is_team_owner(_team_id) then
    raise exception 'only the team owner can remove members'
      using errcode = '42501';
  end if;

  if _member_id = _caller then
    raise exception 'you cannot remove yourself; use leave team'
      using errcode = 'P0001';
  end if;

  select role
    into _target_role
  from public.team_members
  where team_id = _team_id
    and user_id = _member_id;

  if _target_role is null then
    raise exception 'that person is no longer a member of this team'
      using errcode = 'P0001';
  end if;

  -- An owner may be removed only while another owner remains. The
  -- deferred team_members_require_owner trigger is the final guard.
  if _target_role = 'owner' then
    select count(*)
      into _other_owners
    from public.team_members
    where team_id = _team_id
      and role = 'owner'
      and user_id <> _member_id;

    if _other_owners = 0 then
      raise exception 'the last owner cannot be removed'
        using errcode = 'P0001';
    end if;
  end if;

  delete from public.team_members
  where team_id = _team_id
    and user_id = _member_id;
end;
$$;

revoke execute on function public.remove_team_member(uuid, uuid) from public, anon;
grant execute on function public.remove_team_member(uuid, uuid) to authenticated;

-- ---------- 3. Allow deleting a non-last owner -----------------------
-- The previous guard blocked every owner delete. Deleting an owner is now
-- allowed when another owner remains; the deferred constraint trigger
-- still rejects the last owner at commit. A team cascade delete is
-- allowed because the parent teams row is already gone.
create or replace function public.prevent_owner_membership_delete()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.role = 'owner'
    and exists (
      select 1 from public.teams where id = old.team_id
    )
    and not exists (
      select 1
      from public.team_members
      where team_id = old.team_id
        and user_id <> old.user_id
        and role = 'owner'
    )
  then
    raise exception 'the last owner cannot be removed'
      using errcode = 'P0001';
  end if;

  return old;
end;
$$;

comment on function public.change_team_member_role(
  uuid,
  uuid,
  public.team_role
) is
  'Owner-only role change. Role is limited to the team_role enum; the last owner cannot be demoted.';

comment on function public.remove_team_member(uuid, uuid) is
  'Owner-only removal. Members and non-last owners can be removed; the last owner cannot.';
