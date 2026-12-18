-- Run once in the Supabase SQL editor. Widens audit_log's checks to every action and target type in
-- app/admin/(panel)/_data/audit.ts (events, gallery, editor sections, academic year were being dropped).
-- When audit.ts gains a value, add it here too: logAudit never throws, so a missing value silently loses the row.
alter table public.audit_log drop constraint if exists audit_log_action_check;
alter table public.audit_log add constraint audit_log_action_check check (action in (
  'lead.status', 'lead.edit', 'lead.delete',
  'user.create', 'user.role', 'user.sections', 'user.delete',
  'export.csv',
  'post.create', 'post.edit', 'post.delete',
  'banner.edit',
  'testimonial.create', 'testimonial.edit', 'testimonial.delete', 'testimonial.reorder',
  'event.create', 'event.edit', 'event.delete',
  'gallery.create', 'gallery.edit', 'gallery.delete', 'gallery.reorder',
  'settings.academic_year'
));
alter table public.audit_log drop constraint if exists audit_log_target_type_check;
alter table public.audit_log add constraint audit_log_target_type_check check (target_type in (
  'lead', 'user', 'report', 'post', 'banner', 'testimonial', 'event', 'gallery', 'setting'
));
