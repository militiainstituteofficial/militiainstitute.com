'use server';

import { revalidatePath } from 'next/cache';
import { adminClient } from '@/app/lib/supabase/admin';
import { requireSection } from '@/app/admin/(panel)/_data/auth';
import { logAudit } from '@/app/admin/(panel)/_data/audit';
import { validateLead } from '@/app/application/fields';
import { DENIED, UUID } from '@/app/admin/(panel)/_data/action-utils';
import { isAcademicYear } from '@/app/lib/academicYear';
import { STATUSES } from '@/app/admin/(panel)/_data/constants';

export type LeadResult = { ok: true } | { error: string; fieldErrors?: Record<string, string> };

export async function updateLeadStatus(id: string, status: string): Promise<LeadResult> {
  if (!UUID.test(id) || !STATUSES.includes(status)) return { error: 'Could not update the status.' };

  const me = await requireSection('applications');
  if (!me) return { error: 'You do not have permission to change this.' };

  // Service role: RLS lets only admins change leads, and editors are allowed by the section check above.
  const db = adminClient();
  const { data: old } = await db.from('leads').select('name, status').eq('id', id).maybeSingle();

  // .select() detects a row that no longer exists.
  const { data: rows, error } = await db.from('leads').update({ status }).eq('id', id).select('id');
  if (error || !rows?.length) return { error: 'Could not update the status.' };

  await logAudit(me, { action: 'lead.status', targetType: 'lead', targetId: id, targetLabel: old?.name ?? '', details: { from: old?.status ?? null, to: status } });
  revalidatePath('/admin/applications');
  return { ok: true };
}

// Edit and delete need the service-role client: RLS lets the session client change only status and notes, and has no delete policy.
export async function updateLead(id: string, input: Record<string, unknown>): Promise<LeadResult> {
  const me = await requireSection('applications');
  if (!me) return DENIED;
  if (!UUID.test(String(id)) || !input || typeof input !== 'object') return { error: 'Could not save the changes.' };

  const db = adminClient();
  const { data: old } = await db.from('leads').select('*').eq('id', id).maybeSingle();
  const { values, errors } = validateLead(input, old?.course);
  const notes = typeof input.notes === 'string' ? input.notes.trim().slice(0, 2000) : '';
  if (Object.keys(errors).length) return { error: 'Fix the highlighted fields.', fieldErrors: errors };

  const { message, ...rest } = values;
  const next: Record<string, unknown> = { ...rest, message: message || null, notes: notes || null };
  const { data, error } = await db.from('leads').update(next).eq('id', id).select('id');
  if (error || !data?.length) return { error: 'Could not save the changes.' };

  // Field names only, never values.
  const fields = Object.keys(next).filter((k) => (old?.[k] ?? '') !== (next[k] ?? ''));
  await logAudit(me, { action: 'lead.edit', targetType: 'lead', targetId: id, targetLabel: old?.name ?? String(next.name ?? ''), details: { fields } });

  revalidatePath('/admin/applications');
  return { ok: true };
}

export async function deleteLead(id: string): Promise<LeadResult> {
  const me = await requireSection('applications');
  if (!me) return DENIED;
  if (!UUID.test(String(id))) return { error: 'Could not delete this.' };

  const db = adminClient();
  const { data: old } = await db.from('leads').select('name, kind').eq('id', id).maybeSingle();
  const { data, error } = await db.from('leads').delete().eq('id', id).select('id');
  if (error || !data?.length) return { error: 'Could not delete this.' };

  await logAudit(me, { action: 'lead.delete', targetType: 'lead', targetId: id, targetLabel: old?.name ?? '', details: { kind: old?.kind ?? null } });

  revalidatePath('/admin/applications');
  return { ok: true };
}

export async function saveAcademicYear(value: string): Promise<LeadResult> {
  const me = await requireSection('applications');
  if (!me) return DENIED;
  const year = typeof value === 'string' ? value.trim() : '';
  if (!isAcademicYear(year)) return { error: 'Fix the highlighted fields.', fieldErrors: { year: 'Use the format 2026-27, where the second part is the next year.' } };

  const db = adminClient();
  const { data: old } = await db.from('app_settings').select('value').eq('key', 'academic_year').maybeSingle();
  const { error } = await db.from('app_settings').upsert({ key: 'academic_year', value: year, updated_at: new Date().toISOString() });
  if (error) return { error: 'Could not save the academic year.' };

  await logAudit(me, { action: 'settings.academic_year', targetType: 'setting', targetId: 'academic_year', targetLabel: 'Academic year', details: { from: old?.value ?? null, to: year } });
  revalidatePath('/admin/applications');
  return { ok: true };
}
