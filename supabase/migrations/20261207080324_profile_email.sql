-- =====================================================================
-- FR-08/FR-09: profiles.email for the team-members table
-- =====================================================================
-- The member list shows an email under each name. Email is owned by
-- Supabase Auth, so public.profiles mirrors it and the mirror is kept in
-- sync by triggers. RLS on profiles is unchanged: a row is readable by
-- its owner or by someone who shares a team with that user
-- (profiles_select in 20261203060526_init.sql). The new column inherits
-- that row-level protection; it is not widened.
-- =====================================================================

-- ---------- 1. Mirror column -----------------------------------------
alter table public.profiles
  add column if not exists email text;

comment on column public.profiles.email is
  'Mirror of auth.users.email, kept in sync by triggers. Null for phone-only accounts.';

-- ---------- 2. Backfill existing users --------------------------------
update public.profiles p
set email = u.email
from auth.users u
where u.id = p.id
  and p.email is distinct from u.email;

-- ---------- 3. New signups keep the email -----------------------------
-- Same display-name fallback as before, now writing email in the same
-- insert. The function is SECURITY DEFINER because auth.users has no
-- client-visible write path.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, email)
  values (
    new.id,
    left(
      coalesce(
        nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
        nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
        'Member'
      ),
      80
    ),
    new.email
  );
  return new;
end;
$$;

-- ---------- 4. Email changes stay in sync -----------------------------
-- Supabase Auth can change auth.users.email without touching the profile
-- row, so mirror updates as well as inserts.
create or replace function public.sync_profile_email()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  update public.profiles
  set email = new.email
  where id = new.id;

  return new;
end;
$$;

drop trigger if exists on_auth_user_email_updated on auth.users;
create trigger on_auth_user_email_updated
  after update of email on auth.users
  for each row execute function public.sync_profile_email();

-- ---------- 5. Clients may edit name/avatar, not email ----------------
-- The profile settings form only updates display_name and avatar_url.
-- Column-level grants keep the auth mirror authoritative: a client cannot
-- PATCH profiles.email and desync it from auth.users. The row policy
-- profiles_update_own still restricts the update to the caller's row.
revoke update on public.profiles from authenticated;
grant update (display_name, avatar_url) on public.profiles to authenticated;
