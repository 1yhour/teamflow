-- =====================================================================
-- FR-10: optional team description
-- The My Teams card can show a short description under the team name. It
-- is nullable and capped at 200 characters; the table-level grants and RLS
-- policies already cover the new column, so no policy changes are needed.
-- =====================================================================

alter table public.teams
  add column if not exists description text;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.teams'::regclass
      and conname = 'teams_description_length_check'
  ) then
    alter table public.teams
      add constraint teams_description_length_check
      check (description is null or char_length(description) <= 200);
  end if;
end
$$;

comment on column public.teams.description is
  'Optional short description shown on the My Teams cards (max 200 characters).';
