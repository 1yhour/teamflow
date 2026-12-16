-- =====================================================================
-- Placeholder default for invite_code INSERTs
-- =====================================================================
-- set_team_invite_code_before_insert always replaces invite_code with a
-- fresh 32-character code before constraints are checked. The empty-string
-- default exists only so the column is optional for INSERT (the generated
-- TypeScript Insert type and any future trusted insert path). If the trigger
-- were ever missing, the check constraint would reject the empty value
-- instead of storing a weak code.
-- =====================================================================

alter table public.teams
  alter column invite_code set default '';

comment on column public.teams.invite_code is
  'Server-generated 32-char hex code. Set by the set_team_invite_code_before_insert trigger; never client-writable.';
