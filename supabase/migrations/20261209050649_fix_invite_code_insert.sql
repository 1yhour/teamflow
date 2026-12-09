-- =====================================================================
-- Fix invite code generation on INSERT
-- =====================================================================
-- The previous migration set a column default that calls the private
-- generate_invite_code() function. PostgreSQL evaluates a column default
-- with the privileges of the inserting role, so revoking EXECUTE from
-- authenticated made every team insert fail with
-- "permission denied for function generate_invite_code".
--
-- Move generation into a BEFORE INSERT trigger that runs as its
-- security-definer owner. This also overwrites any client-supplied value,
-- so the code format cannot be weakened even if insert grants change.
-- =====================================================================

create or replace function public.set_team_invite_code()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.invite_code := public.generate_invite_code();
  return new;
end;
$$;

revoke execute on function public.set_team_invite_code()
  from public, anon, authenticated;

-- The trigger now supplies the value; a default would still run with the
-- client's privileges and fail before the trigger.
alter table public.teams
  alter column invite_code drop default;

drop trigger if exists set_team_invite_code_before_insert on public.teams;

create trigger set_team_invite_code_before_insert
  before insert on public.teams
  for each row execute function public.set_team_invite_code();
