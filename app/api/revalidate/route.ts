import { revalidateTag } from 'next/cache';
import { isAuthorized, tagForTable } from '@/app/lib/revalidate';

// Supabase Database Webhook target: expires the public cache when rows change outside the admin actions.
// Setup: supabase/live_updates.sql. Env: REVALIDATE_SECRET (same value as the webhook's x-revalidate-secret header).
export async function POST(req: Request) {
  if (!isAuthorized(req.headers.get('x-revalidate-secret'), process.env.REVALIDATE_SECRET)) return new Response(null, { status: 401 });
  let table: unknown;
  try { table = (await req.json())?.table; } catch { return new Response(null, { status: 400 }); }
  const tag = tagForTable(table);
  if (!tag) return new Response(null, { status: 400 });
  // expire: 0 = no stale view: the next request blocks on fresh data (max would serve one stale page first).
  revalidateTag(tag, { expire: 0 });
  return Response.json({ revalidated: tag });
}
