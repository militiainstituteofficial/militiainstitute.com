import { cache } from 'react';
import { createClient } from '@/app/lib/supabase/server';
import type { Role, Section } from '@/app/admin/(panel)/_data/constants';

/** Verified session + panel role, once per request (layout and pages share it). Null when not an admins-table user. */
export const getPanelUser = cache(async (): Promise<{ userId: string; email: string; role: Exclude<Role, 'none'>; sections: string[] } | null> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const sub = data?.claims?.sub;
  if (!sub) return null;
  // '*' not 'role, sections': still signs in before supabase/admin_sections.sql has run.
  const { data: admin } = await supabase.from('admins').select('*').eq('user_id', sub).maybeSingle();
  if (!admin) return null;
  return { userId: sub, email: String(data.claims.email ?? ''), role: admin.role, sections: admin.sections ?? [] };
});

/** Re-verifies the session and returns the caller only when they hold the 'admin' role. */
export async function requireAdmin(): Promise<{ userId: string; email: string } | null> {
  const u = await getPanelUser();
  return u?.role === 'admin' ? { userId: u.userId, email: u.email } : null;
}

/** Like requireAdmin, but also lets an editor through when this section is allotted to them. */
export async function requireSection(section: Section): Promise<{ userId: string; email: string } | null> {
  const u = await getPanelUser();
  const ok = u?.role === 'admin' || (u?.role === 'editor' && u.sections.includes(section));
  return u && ok ? { userId: u.userId, email: u.email } : null;
}
