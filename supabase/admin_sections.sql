-- Run once in the Supabase SQL editor.
-- Adds the 'editor' role and the per-user list of sections an editor may change (see SECTIONS in
-- app/admin/(panel)/_data/constants.ts). Admins and viewers keep an empty list.
alter table public.admins add column if not exists sections text[] not null default '{}';

-- Replace any existing role check (its name is unknown) with one that allows 'editor'.
do $$
declare c record;
begin
  for c in
    select conname from pg_constraint
    where conrelid = 'public.admins'::regclass and contype = 'c' and pg_get_constraintdef(oid) ilike '%role%'
  loop
    execute format('alter table public.admins drop constraint %I', c.conname);
  end loop;
end $$;
alter table public.admins drop constraint if exists admins_sections_check;
alter table public.admins add constraint admins_role_check check (role in ('admin', 'editor', 'viewer'));
alter table public.admins add constraint admins_sections_check
  check (sections <@ array['applications', 'blog', 'events', 'site-banners', 'testimonials']);

-- If role is a Postgres enum instead of text, the check above fails: run this first and retry.
--   alter type <role_enum_name> add value if not exists 'editor';

-- If audit_log has a check constraint on action names, add 'user.sections' to it by hand
-- (audit writes never throw, so a missing value only drops those log rows).
