import { cache } from 'react';
import { createClient } from '@/app/lib/supabase/server';
import type { Role } from '@/app/admin/(panel)/_data/constants';

/** Verified session + panel role, once per request (layout and pages share it). Null when not an admins-table user. */
export const getPanelUser = cache(async (): Promise<{ userId: string; email: string; role: Exclude<Role, 'none'> } | null> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const sub = data?.claims?.sub;
  if (!sub) return null;
  const { data: admin } = await supabase.from('admins').select('role').eq('user_id', sub).maybeSingle();
  if (!admin) return null;
  return { userId: sub, email: String(data.claims.email ?? ''), role: admin.role };
});

/** Re-verifies the session and returns the caller only when they hold the 'admin' role. */
export async function requireAdmin(): Promise<{ userId: string; email: string } | null> {
  const u = await getPanelUser();
  return u?.role === 'admin' ? { userId: u.userId, email: u.email } : null;
}
