import { adminClient } from '@/app/lib/supabase/admin';

export type AuditAction = 'lead.status' | 'lead.edit' | 'lead.delete' | 'user.create' | 'user.role' | 'user.sections' | 'user.delete' | 'export.csv' | 'post.create' | 'post.edit' | 'post.delete' | 'banner.edit' | 'testimonial.create' | 'testimonial.edit' | 'testimonial.delete' | 'testimonial.reorder' | 'event.create' | 'event.edit' | 'event.delete' | 'gallery.create' | 'gallery.edit' | 'gallery.delete' | 'gallery.reorder' | 'settings.academic_year';

/** Records who did what. Never throws and never blocks the action it describes. Keep details small: no phone numbers, no passwords. */
export async function logAudit(
  actor: { userId: string; email: string },
  entry: {
    action: AuditAction;
    targetType: 'lead' | 'user' | 'report' | 'post' | 'banner' | 'testimonial' | 'event' | 'gallery' | 'setting';
    targetId: string;
    targetLabel: string;
    details?: Record<string, unknown>;
  },
) {
  try {
    const { error } = await adminClient().from('audit_log').insert({
      actor_id: actor.userId,
      actor_email: actor.email.slice(0, 254),
      action: entry.action,
      target_type: entry.targetType,
      target_id: entry.targetId.slice(0, 100),
      target_label: entry.targetLabel.slice(0, 200),
      details: entry.details ?? {},
    });
    if (error) console.error('audit log failed', error.message);
  } catch (e) {
    console.error('audit log failed', e);
  }
}
