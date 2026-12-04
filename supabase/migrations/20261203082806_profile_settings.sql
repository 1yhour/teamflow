-- =====================================================================
-- Profile settings: editable display name + private avatar storage
-- =====================================================================

-- ---------- 1. profiles.updated_at ------------------------------------
alter table public.profiles
  add column updated_at timestamptz not null default now();

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- ---------- 2. Display name length ------------------------------------
-- The app requires 2-80 characters when a user edits their name. The
-- database allows 1 so email-prefix fallbacks from signup remain valid.
-- Normalise any legacy rows first so adding the constraint cannot fail.
update public.profiles
set display_name = 'Member'
where btrim(display_name) = '';

update public.profiles
set display_name = left(display_name, 80)
where char_length(display_name) > 80;

alter table public.profiles
  add constraint profiles_display_name_length
  check (char_length(display_name) between 1 and 80);

-- Keep future signups inside the same limits. The original trigger used
-- the raw metadata value, which could be empty or longer than 80 chars.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    left(
      coalesce(
        nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
        nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
        'Member'
      ),
      80
    )
  );
  return new;
end;
$$;

-- ---------- 3. Backfill missing profiles ------------------------------
-- Users created before the trigger existed (or whose profile was removed)
-- still need a row so settings and avatars work.
insert into public.profiles (id, display_name)
select
  u.id,
  left(
    coalesce(
      nullif(btrim(u.raw_user_meta_data ->> 'full_name'), ''),
      nullif(split_part(coalesce(u.email, ''), '@', 1), ''),
      'Member'
    ),
    80
  )
from auth.users u
where not exists (
  select 1 from public.profiles p where p.id = u.id
);

-- ---------- 4. Private avatars bucket ---------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  false,
  2097152, -- 2 MB
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- ---------- 5. Storage policies ---------------------------------------
-- Each user owns the first folder of their object path, e.g.
-- <user_id>/avatar. Authenticated teammates may read avatars so they can
-- be shown later; anonymous visitors cannot.

drop policy if exists "avatars_insert_own" on storage.objects;
create policy "avatars_insert_own" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "avatars_update_own" on storage.objects;
create policy "avatars_update_own" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "avatars_delete_own" on storage.objects;
create policy "avatars_delete_own" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "avatars_select_authenticated" on storage.objects;
create policy "avatars_select_authenticated" on storage.objects
  for select to authenticated
  using (bucket_id = 'avatars');

-- ---------- 6. Document the avatar_url contract -----------------------
comment on column public.profiles.avatar_url is
  'Storage path in the private avatars bucket (for example <user_id>/avatar), not a public URL. Resolve a signed URL server-side before rendering.';
