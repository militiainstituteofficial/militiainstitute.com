-- Run once in the Supabase SQL editor. Past events shown on /events, managed at /admin/events.
create table if not exists public.past_events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  event_date date not null,
  summary text not null default '' check (char_length(summary) <= 600),
  -- Storage paths in the event-photos bucket, and YouTube links. Up to 4 of each.
  photos text[] not null default '{}' check (cardinality(photos) <= 4),
  videos text[] not null default '{}' check (cardinality(videos) <= 4),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.past_events enable row level security;
-- Anyone may read (the public events page); writes go through the service-role admin actions only.
create policy "past_events public read" on public.past_events for select using (true);

-- Public bucket for the photos (2 MB WebP each; the admin converts before upload).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('event-photos', 'event-photos', true, 2097152, array['image/webp'])
on conflict (id) do nothing;
