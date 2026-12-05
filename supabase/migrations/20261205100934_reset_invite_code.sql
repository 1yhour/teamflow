-- =====================================================================
-- FR-07: reset a team's invite code
-- The owner gets a fresh code; the previous /join/<code> link stops
-- resolving because join_team() looks the code up on the teams row.
-- =====================================================================

create or replace function public.reset_invite_code(_team_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  _code text;
  _attempt integer;
begin
  if not public.is_team_owner(_team_id) then
    raise exception 'only the owner can reset the invite code'
      using errcode = 'P0001';
  end if;

  -- invite_code has a unique constraint. A collision is very unlikely at
  -- 12 hex characters, but retry a few times instead of failing the reset.
  for _attempt in 1..5 loop
    _code := substr(replace(gen_random_uuid()::text, '-', ''), 1, 12);

    begin
      update public.teams
      set invite_code = _code
      where id = _team_id;

      return _code;
    exception
      when unique_violation then
        if _attempt = 5 then
          raise;
        end if;
    end;
  end loop;

  raise exception 'could not generate a unique invite code';
end;
$$;

revoke execute on function public.reset_invite_code(uuid) from public, anon;
grant execute on function public.reset_invite_code(uuid) to authenticated;
