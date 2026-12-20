-- Keeps caches fresh when data changes outside the admin actions. Idempotent: safe to re-run.
-- The shared secret lives in Vault (name 'revalidate_secret'), never in this file; the site reads the same value from REVALIDATE_SECRET.
--   select vault.create_secret('<secret>', 'revalidate_secret');   -- once, by hand

-- 1. Admin live refresh: Realtime publishes row changes to open admin tabs (RLS still applies per user).
--    Not the analytics `events` table: every page view would refresh every admin tab.
do $$
declare t text;
begin
  foreach t in array array['leads','posts','event_listings','testimonials','gallery_photos','banners','admins','audit_log','app_settings'] loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

-- 2. Public cache, instant: a change POSTs {table} to /api/revalidate, which expires that table's cache tag.
--    pg_net is async, so a failed call never blocks or fails the write.
create extension if not exists pg_net;

create or replace function private.notify_revalidate() returns trigger
language plpgsql security definer set search_path = '' as $$
declare s text;
begin
  select decrypted_secret into s from vault.decrypted_secrets where name = 'revalidate_secret';
  if s is null then return null; end if;
  perform net.http_post(
    url := 'https://www.militiainstitute.com/api/revalidate',
    body := jsonb_build_object('table', tg_table_name),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-revalidate-secret', s)
  );
  return null;
end $$;
revoke all on function private.notify_revalidate() from public, anon, authenticated;

-- One call per statement, not per row (bulk gallery deletes stay one request).
do $$
declare t text;
begin
  foreach t in array array['posts','testimonials','gallery_photos','banners','event_listings'] loop
    execute format('drop trigger if exists revalidate_public_cache on public.%I', t);
    execute format('create trigger revalidate_public_cache after insert or update or delete on public.%I for each statement execute function private.notify_revalidate()', t);
  end loop;
end $$;

-- Video testimonials are a JSON file in the testimonial-videos Storage bucket. storage.objects is owned by
-- supabase_storage_admin, so no trigger there: the admin video actions already call updateTag, and cacheLife('hours') covers the rest.
