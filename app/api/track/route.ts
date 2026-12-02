import { after } from 'next/server';
import { anon } from '@/app/lib/supabase/anon';
import { channelOf, isBot, requestMeta, sameOrigin, visitorHash } from '@/app/lib/track/server';
import { MAX_BODY, parsePayload } from '@/app/lib/track/validate';

// Always 204: bots and bad payloads learn nothing. The RPC runs after the response is sent.
export async function POST(req: Request) {
  // Off unless ANALYTICS_ENABLED=true (set on Vercel Production only), so dev and previews record nothing.
  if (process.env.ANALYTICS_ENABLED !== 'true') return new Response(null, { status: 204 });
  try {
    const h = req.headers;
    const prefetch = h.get('purpose') === 'prefetch' || h.get('sec-purpose')?.includes('prefetch') || h.has('next-router-prefetch');
    if (!sameOrigin(req) || prefetch || isBot(h.get('user-agent') ?? '')) return new Response(null, { status: 204 });
    // content-length is optional over HTTP/2, so a missing one is allowed and the body is checked after reading.
    // shortcut: a chunked body is read in full before the size check (the platform caps request size); stream with a byte cap if abused.
    if (Number(h.get('content-length')) > MAX_BODY) return new Response(null, { status: 413 });
    const body = await req.text();
    if (body.length > MAX_BODY) return new Response(null, { status: 413 });
    const parsed = parsePayload(body, h.get('x-forwarded-host') ?? h.get('host') ?? '');
    if (parsed) {
      const visitor = visitorHash(h);
      const meta = requestMeta(h);
      const rows = parsed.map((r) => ({ ...r, ...meta, visitor, channel: channelOf(r.referrer_host, r.utm_source) }));
      after(async () => {
        try { await anon.rpc('ingest_events', { secret: process.env.INGEST_SECRET, rows }); } catch {}
      });
    }
  } catch (e) { console.error('track failed', e); } // e.g. ANALYTICS_SALT missing; never surface to the client
  return new Response(null, { status: 204 });
}
