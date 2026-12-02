'use server';

import { headers } from 'next/headers';
import { anon } from '@/app/lib/supabase/anon';
import { channelOf, isBot, requestMeta, visitorHash } from '@/app/lib/track/server';
import { clean, validateLead } from '@/app/application/fields';

export type FormState = { ok: boolean; errors?: Record<string, string>; message?: string };

export async function submitLead(_: FormState, fd: FormData): Promise<FormState> {
  if (clean(fd.get('website'), 50)) return { ok: true }; // honeypot: fake success

  const { values, errors } = validateLead(Object.fromEntries(fd));
  if (fd.get('consent') !== 'on') errors.consent = 'Please agree so we can contact you.';
  if (Object.keys(errors).length) return { ok: false, errors };
  const { kind, message, ...rest } = values;

  const h = await headers();
  if (isBot(h.get('user-agent') ?? '')) return { ok: true }; // crawlers and UA-less scripts: fake success

  let refHost: string | null = null;
  try {
    const u = new URL(h.get('referer') ?? '');
    refHost = u.host === h.get('host') ? null : u.hostname;
  } catch {} // absent or malformed referer: leave refHost null

  // Never lose a lead over analytics config: fall back to a random id if the salt is missing.
  const safeVisitor = (hh: Headers) => { try { return visitorHash(hh); } catch (e) { console.error('visitorHash failed', e); return crypto.randomUUID().replace(/-/g, ''); } };
  const lead = { kind, ...rest, ...(message && { message }) };
  const ev = {
    visitor: safeVisitor(h),
    path: '/application',
    referrer_host: refHost,
    channel: channelOf(refHost, null),
    ...requestMeta(h),
  };

  const { error } = await anon.rpc('submit_lead', { secret: process.env.INGEST_SECRET, lead, ev });
  if (error) {
    return {
      ok: false,
      message: error.message?.includes('rate_limited')
        ? 'You have sent several requests today. Please message us on WhatsApp instead.'
        : 'Something went wrong. Please try again, or message us on WhatsApp.',
    };
  }
  return { ok: true };
}
