'use server';

import { revalidatePath } from 'next/cache';
import { adminClient } from '@/app/lib/supabase/admin';
import { requireAdmin } from '@/app/admin/(panel)/_data/auth';
import { logAudit } from '@/app/admin/(panel)/_data/audit';
import { DENIED, UUID, cleanSections } from '@/app/admin/(panel)/_data/action-utils';
import { ROLE_LABELS } from '@/app/admin/(panel)/_data/constants';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SELF = "You can't change your own access.";

export type UserResult = { ok: true } | { error: string; field?: 'email' | 'password' };

async function otherAdminExists(db: ReturnType<typeof adminClient>, exceptId: string) {
  const { count } = await db.from('admins').select('user_id', { count: 'exact', head: true }).eq('role', 'admin').neq('user_id', exceptId);
  return (count ?? 0) > 0;
}

export async function createUser(email: string, password: string, role: string, sections: unknown = []): Promise<UserResult> {
  const me = await requireAdmin();
  if (!me) return DENIED;
  email =String(email).trim().toLowerCase();
  if (!EMAIL.test(email) || email.length > 254) return { error: 'Enter a valid email address.', field: 'email' };
  if (typeof password !== 'string' || password.length < 12 || password.length > 72)
    return { error: 'Use 12 to 72 characters.', field: 'password' };
  if (role !== 'admin' && role !== 'editor' && role !== 'viewer') return { error: 'Choose an access level.' };
  const allotted = role === 'editor' ? cleanSections(sections) : [];
  if (!allotted) return { error: 'Choose valid sections.' };

  const db = adminClient();
  const { data, error } = await db.auth.admin.createUser({ email, password, email_confirm: true });
  if (error || !data.user) {
    return /already|registered|exists/i.test(error?.message ?? '')
      ? { error: 'That email already has an account.', field: 'email' }
      : { error: 'Could not create the user.' };
  }
  const { error: insErr } = await db.from('admins').insert({ user_id: data.user.id, role, sections: allotted });
  if (insErr) {
    await db.auth.admin.deleteUser(data.user.id);
    return { error: 'Could not create the user.' };
  }
  await logAudit(me, { action: 'user.create', targetType: 'user', targetId: data.user.id, targetLabel: email, details: { role, ...(allotted.length && { sections: allotted }) } });
  revalidatePath('/admin/users');
  return { ok: true };
}

export async function setRole(userId: string, role: string): Promise<UserResult> {
  const me = await requireAdmin();
  if (!me) return DENIED;
  if (!UUID.test(userId) || !Object.keys(ROLE_LABELS).includes(role)) return { error: 'Could not update access.' };
  if (userId === me.userId) return { error: SELF };

  const db = adminClient();
  // The caller is a different admin, so one admin always remains; this guards a concurrent demotion race.
  if (role !== 'admin' && !(await otherAdminExists(db, userId)) ) return { error: 'There must be at least one admin.' };
  const { data: old } = await db.from('admins').select('role').eq('user_id', userId).maybeSingle();
  const { error } =
    role === 'none'
      ? await db.from('admins').delete().eq('user_id', userId)
      : await db.from('admins').upsert({ user_id: userId, role, sections: [] }); // sections are set separately, via setSections
  if (error) return { error: 'Could not update access.' };
  const { data: u } = await db.auth.admin.getUserById(userId);
  await logAudit(me, { action: 'user.role', targetType: 'user', targetId: userId, targetLabel: u?.user?.email ?? '', details: { from: old?.role ?? 'none', to: role } });
  revalidatePath('/admin/users');
  return { ok: true };
}

export async function setSections(userId: string, sections: unknown): Promise<UserResult> {
  const me = await requireAdmin();
  if (!me) return DENIED;
  const clean = cleanSections(sections);
  if (!UUID.test(String(userId)) || !clean) return { error: 'Could not update sections.' };
  if (userId === me.userId) return { error: SELF };

  const db = adminClient();
  const { data, error } = await db.from('admins').update({ sections: clean }).eq('user_id', userId).eq('role', 'editor').select('user_id');
  if (error || !data?.length) return { error: 'Could not update sections.' };
  const { data: u } = await db.auth.admin.getUserById(userId);
  await logAudit(me, { action: 'user.sections', targetType: 'user', targetId: userId, targetLabel: u?.user?.email ?? '', details: { sections: clean } });
  revalidatePath('/admin/users');
  return { ok: true };
}

export async function deleteUser(userId: string): Promise<UserResult> {
  const me = await requireAdmin();
  if (!me) return DENIED;
  if (!UUID.test(userId)) return { error: 'Could not delete the user.' };
  if (userId === me.userId) return { error: SELF };

  const db = adminClient();
  if (!(await otherAdminExists(db, userId))) return { error: 'There must be at least one admin.' };
  const [{ data: u }, { data: old }] = await Promise.all([
    db.auth.admin.getUserById(userId),
    db.from('admins').select('role').eq('user_id', userId).maybeSingle(),
  ]);
  const { error } = await db.auth.admin.deleteUser(userId); // admins row cascades
  if (error) return { error: 'Could not delete the user.' };
  await logAudit(me, { action: 'user.delete', targetType: 'user', targetId: userId, targetLabel: u?.user?.email ?? '', details: { role: old?.role ?? 'none' } });
  revalidatePath('/admin/users');
  return { ok: true };
}
