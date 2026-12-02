import { createHmac } from 'node:crypto';

export type Channel = 'google' | 'instagram' | 'facebook' | 'youtube' | 'whatsapp' | 'direct' | 'other';

// (?<!cu): a bare /bot/ also matches CUBOT phones ("CUBOT X30"). Link-preview fetchers (facebookexternalhit, WhatsApp without "Mobile") count as bots.
const BOT = /(?<!cu)bot|crawl|spider|slurp|headless|lighthouse|preview|inspectiontool|mediapartners|facebookexternalhit|whatsapp(?!.*mobile)/i;
export const isBot = (ua: string): boolean => !ua || BOT.test(ua);

/** First-party, cookie-less id: HMAC(HMAC(salt, IST date), host|ip|ua), 32 hex. Rotates daily; raw IP/UA never stored. */
export function visitorHash(h: Headers): string {
  const day = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
  const salt = process.env.ANALYTICS_SALT;
  // Fail closed: an empty salt would make the hash brute-forceable back to the IP.
  if (!salt) throw new Error('ANALYTICS_SALT is not set');
  const key = createHmac('sha256', salt).update(day).digest();
  // The first x-forwarded-for hop is client-supplied; x-real-ip is platform-set, else take the last (proxy-appended) hop.
  const ip = (h.get('x-real-ip') ?? h.get('x-forwarded-for')?.split(',').pop() ?? '').trim();
  const host = h.get('x-forwarded-host') ?? h.get('host') ?? '';
  return createHmac('sha256', key).update(`${host}|${ip}|${h.get('user-agent') ?? ''}`).digest('hex').slice(0, 32);
}

// ponytail: regex UA sniffing covers the browsers that matter here; swap for ua-parser-js if the long tail does.
const BROWSERS: [RegExp, string][] = [
  [/edg/i, 'Edge'], [/opr\/|opera/i, 'Opera'], [/samsungbrowser/i, 'Samsung'],
  [/firefox|fxios/i, 'Firefox'], [/chrome|crios/i, 'Chrome'], [/safari/i, 'Safari'],
];
const OSES: [RegExp, string][] = [
  [/android/i, 'Android'], [/iphone|ipad|ipod/i, 'iOS'], [/windows/i, 'Windows'],
  [/mac os x/i, 'macOS'], [/cros/i, 'ChromeOS'], [/linux/i, 'Linux'],
];
const first = (list: [RegExp, string][], ua: string) => list.find(([re]) => re.test(ua))?.[1] ?? null;

export function parseUa(ua: string) {
  const device = /ipad|tablet|android(?!.*mobile)/i.test(ua) ? 'tablet' : /mobi|iphone|android/i.test(ua) ? 'mobile' : 'desktop';
  return { device, browser: first(BROWSERS, ua), os: first(OSES, ua) };
}

function dec(v: string | null, max: number): string | null {
  if (!v) return null;
  try { v = decodeURIComponent(v); } catch {}
  return v.slice(0, max) || null;
}

export function requestMeta(h: Headers) {
  return {
    ...parseUa(h.get('user-agent') ?? ''),
    country: dec(h.get('x-vercel-ip-country'), 2),
    region: dec(h.get('x-vercel-ip-country-region'), 3),
    city: dec(h.get('x-vercel-ip-city'), 80),
  };
}

const UTM: Record<string, Channel> = {
  google: 'google', instagram: 'instagram', ig: 'instagram', facebook: 'facebook', fb: 'facebook',
  youtube: 'youtube', yt: 'youtube', whatsapp: 'whatsapp', wa: 'whatsapp',
};
export function channelOf(referrerHost: string | null, utmSource: string | null): Channel {
  const u = utmSource ? UTM[utmSource.toLowerCase()] : undefined;
  if (u) return u;
  const r = referrerHost?.toLowerCase();
  if (!r) return 'direct';
  if (/(^|\.)google\./.test(r)) return 'google';
  if (/(^|\.)instagram\.com$/.test(r)) return 'instagram';
  if (/(^|\.)facebook\.com$|^fb\.me$/.test(r)) return 'facebook';
  if (/(^|\.)youtube\.com$|^youtu\.be$/.test(r)) return 'youtube';
  if (/^wa\.me$|(^|\.)whatsapp\.com$/.test(r)) return 'whatsapp';
  return 'other';
}

/** Browsers always send Origin on beacon/fetch POSTs; require it to match our host. */
export function sameOrigin(req: Request): boolean {
  const h = req.headers;
  if (h.get('sec-fetch-site') === 'same-origin') return true;
  const origin = h.get('origin');
  const host = h.get('x-forwarded-host') ?? h.get('host');
  try { return !!origin && !!host && new URL(origin).host === host; } catch { return false; }
}
