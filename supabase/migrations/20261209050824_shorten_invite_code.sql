-- =====================================================================
-- 32-character invite codes
-- =====================================================================
-- One gen_random_uuid() is 128 bits; dropping its hyphens yields 32 hex
-- characters. The previous definition concatenated two UUIDs for 64
-- characters, which was longer than the agreed code format. 128 bits is
-- already far beyond guessing range.
--
-- Any 64-character codes created in the meantime remain valid (the check
-- constraint allows 12-64 characters); this only changes future values.
-- =====================================================================

create or replace function public.generate_invite_code()
returns text
language sql
volatile
set search_path = ''
as $$
  select replace(gen_random_uuid()::text, '-', '');
$$;

revoke execute on function public.generate_invite_code()
  from public, anon, authenticated;
