-- =====================================================================
-- FR-06 / FR-07: invite code security
-- =====================================================================
-- 1. Generate 32-character (128-bit) invite codes from Postgres' CSPRNG.
--    Existing 12-character codes remain valid; only new teams and resets
--    use the longer format.
-- 2. Keep invite_code out of the table-level SELECT grant so team members
--    cannot read the code directly through the Data API. Owners read it
--    through get_invite_code(), which re-checks is_team_owner().
-- 3. Allow owners to change only the team's name/description. The owner
--    transfer path and the invite reset path stay in their security-definer
--    functions, so owner_id and invite_code cannot be set from a client.
-- =====================================================================

-- ---------- 1. Invite code generator ---------------------------------

create or replace function public.generate_invite_code()
returns text
language sql
volatile
set search_path = ''
as $$
  -- Two hyphen-free UUIDs (64 hex characters, 256 bits) using only the
  -- Postgres core CSPRNG. No pgcrypto dependency, so this also works on the
  -- hosted project without enabling an extension. The follow-up migration
  -- 20261209050824 shortens new codes to one UUID (32 characters).
  select replace(gen_random_uuid()::text, '-', '')
      || replace(gen_random_uuid()::text, '-', '');
$$;

revoke execute on function public.generate_invite_code()
  from public, anon, authenticated;

alter table public.teams
  alter column invite_code set default public.generate_invite_code();

-- Keep hand-written or legacy codes from becoming weaker than 12 chars.
do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.teams'::regclass
      and conname = 'teams_invite_code_length_check'
  ) then
    alter table public.teams
      add constraint teams_invite_code_length_check
      check (char_length(invite_code) between 12 and 64);
  end if;
end
$$;

-- ---------- 2. Reset uses the new generator --------------------------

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

  -- invite_code has a unique constraint. A collision is effectively
  -- impossible at 128 bits, but retry a few times instead of failing.
  for _attempt in 1..5 loop
    _code := public.generate_invite_code();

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

revoke execute on function public.reset_invite_code(uuid)
  from public, anon;
grant execute on function public.reset_invite_code(uuid) to authenticated;

-- ---------- 3. Owner-only read --------------------------------------

create or replace function public.get_invite_code(_team_id uuid)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  _code text;
begin
  if not public.is_team_owner(_team_id) then
    raise exception 'only the owner can view the invite code'
      using errcode = '42501';
  end if;

  select t.invite_code
    into _code
  from public.teams t
  where t.id = _team_id;

  return _code;
end;
$$;

revoke execute on function public.get_invite_code(uuid) from public, anon;
grant execute on function public.get_invite_code(uuid) to authenticated;

-- ---------- 4. Column-level privileges on teams ----------------------

-- RLS still decides which rows are visible; these grants decide which
-- columns can be read or written at all. Never re-grant table-level SELECT
-- on public.teams without excluding invite_code.
revoke select, insert, update, delete on public.teams from authenticated;

grant select (id, name, description, owner_id, created_at)
  on public.teams to authenticated;

grant insert (name, description, owner_id)
  on public.teams to authenticated;

grant update (name, description)
  on public.teams to authenticated;

grant delete on public.teams to authenticated;
