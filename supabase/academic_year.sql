-- Run once in the Supabase SQL editor.
-- Tiny key/value settings table. The admin panel reads it with the session client and writes it
-- with the service-role client, so there is deliberately no insert/update policy.
create table if not exists public.app_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now(),
  -- Same rule as app/lib/academicYear.ts: "2026-27", second part = first year + 1.
  constraint app_settings_academic_year_check check (
    key <> 'academic_year'
    or (value ~ '^\d{4}-\d{2}$' and right((left(value, 4)::int + 1)::text, 2) = right(value, 2))
  )
);

alter table public.app_settings enable row level security;
drop policy if exists "app_settings admins read" on public.app_settings;
create policy "app_settings admins read" on public.app_settings for select to authenticated
  using (exists (select 1 from public.admins a where a.user_id = auth.uid()));

insert into public.app_settings (key, value) values ('academic_year', '2026-27') on conflict do nothing;

-- If audit_log has a check constraint on action names, add 'settings.academic_year' to it by hand
-- (audit writes never throw, so a missing value only drops those log rows).
