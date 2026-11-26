'use server';

import { headers } from 'next/headers';
import { anon } from '@/app/lib/supabase/anon';
import { channelOf, isBot, requestMeta, visitorHash } from '@/app/lib/track/server';
import { courses } from '@/app/courses/data';

// Keep in sync with the select in ApplicationForm.tsx ('use server' files can only export async functions).
const DISTRICTS = ['Thiruvananthapuram', 'Kollam', 'Pathanamthitta', 'Alappuzha', 'Kottayam', 'Idukki', 'Ernakulam', 'Thrissur', 'Palakkad', 'Malappuram', 'Kozhikode', 'Wayanad', 'Kannur', 'Kasaragod'];

export type FormState = { ok: boolean; errors?: Record<string, string>; message?: string };

const clean = (v: FormDataEntryValue | null, max: number) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').slice(0, max) : '');

export async function submitLead(_: FormState, fd: FormData): Promise<FormState> {
  if (clean(fd.get('website'), 50)) return { ok: true }; // honeypot: fake success

  const kind = fd.get('kind') === 'enquiry' ? 'enquiry' : 'application';
  const name = clean(fd.get('name'), 80);
  let phone = String(fd.get('phone') ?? '').replace(/\D/g, '');
  if (phone.length === 12 && phone.startsWith('91')) phone = phone.slice(2);
  else if (phone.length === 11 && phone.startsWith('0')) phone = phone.slice(1);
  const course = clean(fd.get('course'), 80);
  const district = clean(fd.get('district'), 40);
  const town = clean(fd.get('town'), 60);
  const message = kind === 'enquiry' ? String(fd.get('message') ?? '').trim().slice(0, 1000) : '';

  const errors: Record<string, string> = {};
  if (name.length < 2) errors.name = 'Enter your name.';
  if (!/^[6-9][0-9]{9}$/.test(phone)) errors.phone = 'Enter a 10-digit mobile number starting with 6, 7, 8 or 9.';
  if (!courses.some((c) => c.name === course)) errors.course = 'Choose a course.';
  if (!DISTRICTS.includes(district)) errors.district = 'Choose your district.';
  if (town.length < 2) errors.town = 'Enter your town or place.';
  if (kind === 'enquiry' && message.length < 2) errors.message = 'Write a short message.';
  if (fd.get('consent') !== 'on') errors.consent = 'Please agree so we can contact you.';
  if (Object.keys(errors).length) return { ok: false, errors };

  const h = await headers();
  if (isBot(h.get('user-agent') ?? '')) return { ok: true };

  let refHost: string | null = null;
  try {
    const u = new URL(h.get('referer') ?? '');
    refHost = u.host === h.get('host') ? null : u.hostname;
  } catch {}

  // Never lose a lead over analytics config: fall back to a random id if the salt is missing.
  const safeVisitor = (hh: Headers) => { try { return visitorHash(hh); } catch { return crypto.randomUUID().replace(/-/g, ''); } };
  const lead = { kind, name, phone, course, district, town, ...(message && { message }) };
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
