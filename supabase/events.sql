-- Run once in the Supabase SQL editor, after past_events.sql.
-- Turns past_events into one listings table for upcoming and past events (split by date, so an upcoming
-- event moves to "Past" by itself). Not named "events": that table holds site analytics.
alter table public.past_events rename to event_listings;
alter policy "past_events public read" on public.event_listings rename to "event_listings public read";
alter table public.event_listings
  add column if not exists slug text,
  add column if not exists type text not null default 'Workshop' check (type in ('Workshop', 'Seminar', 'Admission day')),
  add column if not exists start_time time,
  add column if not exists end_time time,
  add column if not exists fee_label text not null default 'Free' check (char_length(fee_label) <= 60);
update public.event_listings set slug = id::text where slug is null;
alter table public.event_listings alter column slug set not null;
alter table public.event_listings add constraint event_listings_slug_key unique (slug);
alter table public.event_listings add constraint event_listings_slug_format check (slug ~ '^[a-z0-9-]{1,140}$');
-- This project does not auto-grant tables to the API roles; the RLS policy above still decides which rows.
grant select on public.event_listings to anon, authenticated;
