-- =====================================================================
-- FR-09: owner deletes the team
-- =====================================================================
-- The only exit for a team whose sole member is its Owner: they cannot
-- leave (the last Owner is blocked), cannot be demoted, and cannot be
-- removed. Deleting the team is the supported path.
--
-- The delete goes through this function instead of a direct Data API
-- DELETE so that:
--   * authorization is re-checked here instead of relying on a policy the
--     caller could reach with a hand-written request;
--   * the caller gets an explicit message instead of a silent zero-row
--     delete;
--   * PostgREST never builds a DELETE ... RETURNING over public.teams,
--     whose column-level SELECT grants deliberately exclude invite_code.
--
-- Cascades: team_members, projects, and tasks (through projects) are
-- removed. prevent_owner_membership_delete and the deferred
-- team_members_require_owner trigger both skip their checks because the
-- parent teams row is already gone when the cascades fire.
-- =====================================================================

create or replace function public.delete_team(_team_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  _caller uuid := (select auth.uid());
begin
  if _caller is null then
    raise exception 'not authenticated'
      using errcode = '28000';
  end if;

  if not public.is_team_owner(_team_id) then
    raise exception 'only the team owner can delete the team'
      using errcode = '42501';
  end if;

  delete from public.teams where id = _team_id;

  if not found then
    raise exception 'this team no longer exists'
      using errcode = 'P0001';
  end if;
end;
$$;

revoke execute on function public.delete_team(uuid) from public, anon;
grant execute on function public.delete_team(uuid) to authenticated;

comment on function public.delete_team(uuid) is
  'Owner-only team deletion. The only supported exit for a solo Owner; cascades memberships, projects, and tasks.';
