'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/app/lib/supabase/server';
import { adminClient } from '@/app/lib/supabase/admin';
import { requireAdmin } from '@/app/admin/(panel)/_data/auth';
import { logAudit } from '@/app/admin/(panel)/_data/audit';
import { validateLead } from '@/app/application/fields';

const STATUSES = ['new', 'contacted', 'visited', 'enrolled', 'not_interested'];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const DENIED = "You don't have permission.";

export type LeadResult = { ok: true } | { error: string; fieldErrors?: Record<string, string> };

export async function updateLeadStatus(id: string, status: string): Promise<LeadResult> {
  if (!UUID.test(id) || !STATUSES.includes(status)) return { error: 'Could not update the status.' };

  const me = await requireAdmin();
  if (!me) return { error: 'You do not have permission to change this.' };

  const supabase = await createClient();
  const { data: old } = await supabase.from('leads').select('name, status').eq('id', id).maybeSingle();

  // RLS also enforces admin-only; .select() detects a silently filtered row.
  const { data: rows, error } = await supabase.from('leads').update({ status }).eq('id', id).select('id');
  if (error || !rows?.length) return { error: 'Could not update the status.' };

  await logAudit(me, { action: 'lead.status', targetType: 'lead', targetId: id, targetLabel: old?.name ?? '', details: { from: old?.status ?? null, to: status } });
  revalidatePath('/admin/applications');
  return { ok: true };
}

// Edit and delete need the service-role client: RLS lets the session client change only status and notes, and has no delete policy.
export async function updateLead(id: string, input: Record<string, unknown>): Promise<LeadResult> {
  const me = await requireAdmin();
  if (!me) return { error: DENIED };
  if (!UUID.test(String(id)) || !input || typeof input !== 'object') return { error: 'Could not save the changes.' };

  const { values, errors } = validateLead(input);
  const notes = typeof input.notes === 'string' ? input.notes.trim().slice(0, 2000) : '';
  if (Object.keys(errors).length) return { error: 'Fix the highlighted fields.', fieldErrors: errors };

  const { message, ...rest } = values;
  const db = adminClient();
  const next: Record<string, unknown> = { ...rest, message: message || null, notes: notes || null };
  const { data: old } = await db.from('leads').select('*').eq('id', id).maybeSingle();
  const { data, error } = await db.from('leads').update(next).eq('id', id).select('id');
  if (error || !data?.length) return { error: 'Could not save the changes.' };

  // Field names only, never values.
  const fields = Object.keys(next).filter((k) => (old?.[k] ?? '') !== (next[k] ?? ''));
  await logAudit(me, { action: 'lead.edit', targetType: 'lead', targetId: id, targetLabel: old?.name ?? String(next.name ?? ''), details: { fields } });

  revalidatePath('/admin/applications');
  return { ok: true };
}

export async function deleteLead(id: string): Promise<LeadResult> {
  const me = await requireAdmin();
  if (!me) return { error: DENIED };
  if (!UUID.test(String(id))) return { error: 'Could not delete this.' };

  const db = adminClient();
  const { data: old } = await db.from('leads').select('name, kind').eq('id', id).maybeSingle();
  const { data, error } = await db.from('leads').delete().eq('id', id).select('id');
  if (error || !data?.length) return { error: 'Could not delete this.' };

  await logAudit(me, { action: 'lead.delete', targetType: 'lead', targetId: id, targetLabel: old?.name ?? '', details: { kind: old?.kind ?? null } });

  revalidatePath('/admin/applications');
  return { ok: true };
}
