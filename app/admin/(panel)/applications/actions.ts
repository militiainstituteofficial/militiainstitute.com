'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/app/lib/supabase/server';

const STATUSES = ['new', 'contacted', 'visited', 'enrolled', 'not_interested'];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type LeadResult = { ok: true } | { error: string };

export async function updateLeadStatus(id: string, status: string): Promise<LeadResult> {
  if (!UUID.test(id) || !STATUSES.includes(status)) return { error: 'Could not update the status.' };

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const sub = data?.claims?.sub;
  if (!sub) return { error: 'Please sign in again.' };

  const { data: admin } = await supabase.from('admins').select('role').eq('user_id', sub).maybeSingle();
  if (admin?.role !== 'admin') return { error: 'You do not have permission to change this.' };

  // RLS also enforces admin-only; .select() detects a silently filtered row.
  const { data: rows, error } = await supabase.from('leads').update({ status }).eq('id', id).select('id');
  if (error || !rows?.length) return { error: 'Could not update the status.' };

  revalidatePath('/admin/applications');
  return { ok: true };
}
