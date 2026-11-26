import { createClient } from '@supabase/supabase-js';

/** Cookie-less anon client for the ingest / lead RPCs (security definer, secret-gated). Server only. */
export const anon = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
  auth: { persistSession: false, autoRefreshToken: false },
});
