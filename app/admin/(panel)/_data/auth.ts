import { createClient } from '@/app/lib/supabase/server';

/** Re-verifies the session and returns the caller only when they hold the 'admin' role. */
export async function requireAdmin(): Promise<{ userId: string; email: string } | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const sub = data?.claims?.sub;
  if (!sub) return null;
  const { data: admin } = await supabase.from('admins').select('role').eq('user_id', sub).maybeSingle();
  if (admin?.role !== 'admin') return null;
  return { userId: sub, email: String(data.claims.email ?? '') };
}
