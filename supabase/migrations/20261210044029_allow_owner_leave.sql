-- =====================================================================
-- FR-08: allow a non-last Owner to leave
-- =====================================================================
-- The role-change migration allowed removing a non-last owner. Leaving is
-- self-removal, so the same rule applies here: an Owner may leave only while
-- another Owner remains. The deferred team_members_require_owner trigger is
-- still the final guard, and prevent_owner_membership_delete already allows
-- deleting a non-last owner row.
-- =====================================================================

create or replace function public.leave_team(_team_id uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  _caller uuid := (select auth.uid());
  _role public.team_role;
  _other_owners integer;
begin
  if _caller is null then
    raise exception 'not authenticated'
      using errcode = '28000';
  end if;

  select role
    into _role
  from public.team_members
  where team_id = _team_id
    and user_id = _caller;

  if _role is null then
    raise exception 'you are not a member of this team'
      using errcode = 'P0001';
  end if;

  if _role = 'owner' then
    select count(*)
      into _other_owners
    from public.team_members
    where team_id = _team_id
      and role = 'owner'
      and user_id <> _caller;

    if _other_owners = 0 then
      raise exception 'the last owner cannot leave the team'
        using errcode = 'P0001';
    end if;
  end if;

  delete from public.team_members
  where team_id = _team_id
    and user_id = _caller;

  if not found then
    raise exception 'you are no longer a member of this team'
      using errcode = 'P0001';
  end if;
end;
$$;

revoke execute on function public.leave_team(uuid) from public, anon;
grant execute on function public.leave_team(uuid) to authenticated;

comment on function public.leave_team(uuid) is
  'Self-service leave. Members may always leave; an Owner may leave only while another Owner remains.';
