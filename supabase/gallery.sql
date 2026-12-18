-- Run once in the Supabase SQL editor. Public gallery photos shown on /gallery, managed at /admin/gallery.
create table if not exists public.gallery_photos (
  id uuid primary key default gen_random_uuid(),
  -- Object path in the gallery-photos bucket (a WebP the admin converted before upload).
  path text not null check (char_length(path) between 1 and 200),
  caption text not null default '' check (char_length(caption) <= 120),
  alt text not null check (char_length(alt) between 1 and 200),
  category text not null check (category in ('Lab', 'Students', 'Institute')),
  -- Pixel size of the stored image: the public page needs it to reserve space before the photo loads.
  width int not null check (width between 1 and 4000),
  height int not null check (height between 1 and 4000),
  position int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.gallery_photos enable row level security;
-- This project does not auto-grant new tables to the API roles; RLS below still limits anon to published rows.
grant select on public.gallery_photos to anon, authenticated;
-- Visitors (anon) read published rows only; writes go through the service-role admin actions only.
drop policy if exists "gallery_photos public read" on public.gallery_photos;
create policy "gallery_photos public read" on public.gallery_photos for select to anon, authenticated using (published);
-- Panel users also see hidden photos, so /admin/gallery can list and re-publish them.
drop policy if exists "gallery_photos admin read" on public.gallery_photos;
create policy "gallery_photos admin read" on public.gallery_photos for select to authenticated
  using (exists (select 1 from public.admins a where a.user_id = auth.uid()));

-- Public bucket (2 MB WebP each; the admin converts before upload).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('gallery-photos', 'gallery-photos', true, 2097152, array['image/webp'])
on conflict (id) do nothing;

-- Lets an admin grant editors the 'gallery' section (extends admin_sections.sql).
alter table public.admins drop constraint if exists admins_sections_check;
alter table public.admins add constraint admins_sections_check
  check (sections <@ array['applications', 'blog', 'events', 'gallery', 'site-banners', 'testimonials']);

-- If audit_log has a check constraint on action names, add 'gallery.create', 'gallery.edit',
-- 'gallery.delete' and 'gallery.reorder' to it by hand (audit writes never throw, so a missing
-- value only drops those log rows).
